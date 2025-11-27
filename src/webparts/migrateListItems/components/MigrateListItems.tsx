import * as React from 'react';
import styles from './MigrateListItems.module.scss';
import type { IMigrateListItemsProps } from './IMigrateListItemsProps';
import { SourceSelector } from './SourceSelector';
import { DestinationSelector } from './DestinationSelector';
import { MigrationRunner } from './MigrationRunner';
import { LogViewer } from './LogViewer';
import { SharePointListService } from '../services/SharePointListService';
import { IList, IMigrationFilter, IMigrationLog, IListItem } from './types/MigrationTypes';

interface IMigrateListItemsState {
  sourceUrl: string;
  sourceLists: IList[];
  selectedSourceList?: IList;
  sourceFilters: IMigrationFilter;
  eligibleItemCount: number;

  destinationUrl: string;
  destinationLists: IList[];
  selectedDestinationList?: IList;

  isMigrating: boolean;
  migrationProgress: number;
  migrationLogs: IMigrationLog[];

  isLoadingSourceLists: boolean;
  isLoadingDestinationLists: boolean;
  isLoadingCount: boolean;
  hasError: boolean;
  errorMessage?: string;
}

export default class MigrateListItems extends React.Component<IMigrateListItemsProps, IMigrateListItemsState> {
  private migrationAborted: boolean = false;

  constructor(props: IMigrateListItemsProps) {
    super(props);

    this.state = {
      sourceUrl: '',
      sourceLists: [],
      sourceFilters: {},
      eligibleItemCount: 0,

      destinationUrl: '',
      destinationLists: [],

      isMigrating: false,
      migrationProgress: 0,
      migrationLogs: [],

      isLoadingSourceLists: false,
      isLoadingDestinationLists: false,
      isLoadingCount: false,
      hasError: false,
      errorMessage: undefined
    };
  }

  public render(): React.ReactElement<IMigrateListItemsProps> {
    const { hasTeamsContext } = this.props;
    const {
      sourceUrl,
      sourceLists,
      selectedSourceList,
      sourceFilters,
      eligibleItemCount,
      destinationUrl,
      destinationLists,
      selectedDestinationList,
      isMigrating,
      migrationProgress,
      migrationLogs,
      isLoadingSourceLists,
      isLoadingDestinationLists,
      isLoadingCount,
      hasError,
      errorMessage
    } = this.state;

    return (
      <section className={`${styles.migrateListItems} ${hasTeamsContext ? styles.teams : ''}`}>
        <SourceSelector
          sourceUrl={sourceUrl}
          onSourceUrlChange={(url) => this.setState({ sourceUrl: url })}
          sourceLists={sourceLists}
          selectedSourceList={selectedSourceList}
          onSourceListChange={(list) => this.setState({ selectedSourceList: list })}
          isLoadingLists={isLoadingSourceLists}
          sourceFilters={sourceFilters}
          onFiltersChange={(filters) => this.setState({ sourceFilters: filters })}
          eligibleItemCount={eligibleItemCount}
          isLoadingCount={isLoadingCount}
          onLoadLists={() => this.loadSourceLists()}
        />

        <DestinationSelector
          destinationUrl={destinationUrl}
          onDestinationUrlChange={(url) => this.setState({ destinationUrl: url })}
          destinationLists={destinationLists}
          selectedDestinationList={selectedDestinationList}
          onDestinationListChange={(list) => this.setState({ selectedDestinationList: list })}
          isLoadingLists={isLoadingDestinationLists}
          onLoadLists={() => this.loadDestinationLists()}
        />

        <MigrationRunner
          selectedSourceList={selectedSourceList}
          selectedDestinationList={selectedDestinationList}
          eligibleItemCount={eligibleItemCount}
          isMigrating={isMigrating}
          migrationProgress={migrationProgress}
          migrationLogs={migrationLogs}
          onStartMigration={() => this.startMigration()}
          onStopMigration={() => this.stopMigration()}
          onContinueMigration={() => this.continueMigration()}
          hasError={hasError}
          errorMessage={errorMessage}
        />

        <LogViewer logs={migrationLogs} />
      </section>
    );
  }

  private async loadSourceLists(): Promise<void> {
    const { sourceUrl } = this.state;
    if (!sourceUrl) return;

    this.setState({ isLoadingSourceLists: true, hasError: false });

    try {
      const service = new SharePointListService(this.props.httpClient);
      const lists = await service.getLists(sourceUrl);
      this.setState({ sourceLists: lists, isLoadingSourceLists: false });
    } catch (error) {
      console.error('Failed to load source lists:', error);
      this.setState({
        isLoadingSourceLists: false,
        hasError: true,
        errorMessage: `Failed to load source lists: ${(error as Error).message}`
      });
    }
  }

  private async loadDestinationLists(): Promise<void> {
    const { destinationUrl } = this.state;
    if (!destinationUrl) return;

    this.setState({ isLoadingDestinationLists: true, hasError: false });

    try {
      const service = new SharePointListService(this.props.httpClient);
      const lists = await service.getLists(destinationUrl);
      this.setState({ destinationLists: lists, isLoadingDestinationLists: false });
    } catch (error) {
      console.error('Failed to load destination lists:', error);
      this.setState({
        isLoadingDestinationLists: false,
        hasError: true,
        errorMessage: `Failed to load destination lists: ${(error as Error).message}`
      });
    }
  }

  private async startMigration(): Promise<void> {
    const { selectedSourceList, selectedDestinationList, sourceUrl, destinationUrl, sourceFilters } = this.state;

    if (!selectedSourceList || !selectedDestinationList) {
      this.setState({ hasError: true, errorMessage: 'Please select source and destination lists' });
      return;
    }

    this.setState({ isMigrating: true, migrationProgress: 0, migrationLogs: [], hasError: false });
    this.migrationAborted = false;

    try {
      const sourceService = new SharePointListService(this.props.httpClient);
      const destService = new SharePointListService(this.props.httpClient);

      // Get items from source
      const items = await sourceService.getItems(sourceUrl, selectedSourceList.Id, sourceFilters);

      // Migrate each item
      for (const item of items) {
        if (this.migrationAborted) break;

        try {
          // Prepare item data (exclude system fields)
          const itemToMigrate = this.prepareItemData(item);

          // Create item in destination
          await destService.createItem(destinationUrl, selectedDestinationList.Id, itemToMigrate);

          // Log success
          const log: IMigrationLog = {
            itemId: item.Id,
            status: 'Success',
            timestamp: new Date().toISOString()
          };

          this.setState((prevState) => ({
            migrationLogs: [...prevState.migrationLogs, log],
            migrationProgress: prevState.migrationProgress + 1
          }));
        } catch (error) {
          // Log error
          const log: IMigrationLog = {
            itemId: item.Id,
            status: 'Error',
            errorMessage: (error as Error).message,
            timestamp: new Date().toISOString()
          };

          this.setState((prevState) => ({
            migrationLogs: [...prevState.migrationLogs, log],
            migrationProgress: prevState.migrationProgress + 1,
            hasError: true,
            errorMessage: `Failed to migrate item ${item.Id}: ${(error as Error).message}`
          }));

          // Stop on error - wait for user decision
          break;
        }
      }

      if (!this.migrationAborted) {
        this.setState({ isMigrating: false });
      }
    } catch (error) {
      console.error('Migration failed:', error);
      this.setState({
        isMigrating: false,
        hasError: true,
        errorMessage: `Migration error: ${(error as Error).message}`
      });
    }
  }

  private stopMigration(): void {
    this.migrationAborted = true;
    this.setState({ isMigrating: false, hasError: false, errorMessage: undefined });
  }

  private continueMigration(): void {
    this.setState({ hasError: false, errorMessage: undefined });
    // Resume migration from next item
    this.startMigration().catch(() => {
      // Handled by error state
    });
  }

  private prepareItemData(item: IListItem): Partial<IListItem> {
    // Remove system fields that shouldn't be migrated
    const systemFields = ['Id', 'GUID', 'ContentTypeId', 'Created', 'CreatedBy', 'Modified', 'ModifiedBy'];
    const prepared: Partial<IListItem> = {};

    Object.keys(item).forEach((key) => {
      if (systemFields.indexOf(key) === -1) {
        prepared[key] = item[key];
      }
    });

    return prepared;
  }
}
