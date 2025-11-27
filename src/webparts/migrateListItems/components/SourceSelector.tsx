import * as React from 'react';
import {
  TextField,
  Dropdown,
  IDropdownOption,
  Button,
  Spinner,
  SpinnerSize,
  Text
} from '@fluentui/react';
import styles from './MigrateListItems.module.scss';
import { IList, IMigrationFilter } from './types/MigrationTypes';

export interface ISourceSelectorProps {
  sourceUrl: string;
  onSourceUrlChange: (url: string) => void;
  sourceLists: IList[];
  selectedSourceList?: IList;
  onSourceListChange: (list: IList) => void;
  isLoadingLists: boolean;
  sourceFilters: IMigrationFilter;
  onFiltersChange: (filters: IMigrationFilter) => void;
  eligibleItemCount: number;
  isLoadingCount: boolean;
  onLoadLists: () => void;
}

export const SourceSelector: React.FC<ISourceSelectorProps> = ({
  sourceUrl,
  onSourceUrlChange,
  sourceLists,
  selectedSourceList,
  onSourceListChange,
  isLoadingLists,
  sourceFilters,
  onFiltersChange,
  eligibleItemCount,
  isLoadingCount,
  onLoadLists
}) => {
  const listOptions: IDropdownOption[] = sourceLists.map(list => ({
    key: list.Id,
    text: list.Title
  }));

  return (
    <div className={styles.panel}>
      <div style={{ marginBottom: '16px' }}>
        <h2>📋 Source Selection</h2>
      </div>
      
      <div style={{ marginBottom: '16px' }}>
        <TextField
          label="Source Site Collection URL"
          placeholder="https://tenant.sharepoint.com/sites/sourceSite"
          value={sourceUrl}
          onChange={(e, newValue) => onSourceUrlChange(newValue || '')}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              onLoadLists();
            }
          }}
          styles={{ root: { marginBottom: '12px' } }}
        />
        <Button
          primary
          onClick={onLoadLists}
          disabled={!sourceUrl}
          text="Load Source Lists"
        />

        {isLoadingLists && <Spinner size={SpinnerSize.small} label="Loading lists..." />}
      </div>

      {sourceLists.length > 0 && (
        <div style={{ marginBottom: '16px' }}>
          <Dropdown
            label="Select Source List"
            placeholder="Choose a list..."
            options={listOptions}
            selectedKey={selectedSourceList?.Id}
            onChange={(e, option) => {
              const list = sourceLists.find((l) => l.Id === option?.key);
              if (list) onSourceListChange(list);
            }}
          />
        </div>
      )}

      {selectedSourceList && (
        <div style={{ marginBottom: '16px' }}>
          <h3>Filters (Optional)</h3>
          
          <TextField
            label="Created Date (From)"
            type="datetime-local"
            value={sourceFilters.createdDateFrom || ''}
            onChange={(e, newValue) =>
              onFiltersChange({ ...sourceFilters, createdDateFrom: newValue })
            }
            styles={{ root: { marginBottom: '12px' } }}
          />

          <TextField
            label="Modified Date (From)"
            type="datetime-local"
            value={sourceFilters.modifiedDateFrom || ''}
            onChange={(e, newValue) =>
              onFiltersChange({ ...sourceFilters, modifiedDateFrom: newValue })
            }
            styles={{ root: { marginBottom: '12px' } }}
          />

          <TextField
            label="Item ID (From)"
            type="number"
            value={sourceFilters.itemIdFrom?.toString() || ''}
            onChange={(e, newValue) =>
              onFiltersChange({
                ...sourceFilters,
                itemIdFrom: newValue ? parseInt(newValue, 10) : undefined
              })
            }
            styles={{ root: { marginBottom: '12px' } }}
          />

          <Button
            text={isLoadingCount ? 'Counting...' : 'Count Eligible Items'}
            onClick={() => {
              // Trigger count calculation
            }}
            disabled={isLoadingCount}
          />

          {eligibleItemCount > 0 && (
            <div style={{
              marginTop: '16px',
              padding: '12px',
              backgroundColor: '#f3f2f1',
              borderRadius: '4px'
            }}>
              <Text style={{ color: '#107c10', fontWeight: 'bold' }}>
                ✓ Eligible Items: {eligibleItemCount}
              </Text>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
