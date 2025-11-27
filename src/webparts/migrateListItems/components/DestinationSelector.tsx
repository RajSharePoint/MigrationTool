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
import { IList } from './types/MigrationTypes';

export interface IDestinationSelectorProps {
  destinationUrl: string;
  onDestinationUrlChange: (url: string) => void;
  destinationLists: IList[];
  selectedDestinationList?: IList;
  onDestinationListChange: (list: IList) => void;
  isLoadingLists: boolean;
  onLoadLists: () => void;
}

export const DestinationSelector: React.FC<IDestinationSelectorProps> = ({
  destinationUrl,
  onDestinationUrlChange,
  destinationLists,
  selectedDestinationList,
  onDestinationListChange,
  isLoadingLists,
  onLoadLists
}) => {
  const listOptions: IDropdownOption[] = destinationLists.map(list => ({
    key: list.Id,
    text: list.Title
  }));

  return (
    <div className={styles.panel}>
      <div style={{ marginBottom: '16px' }}>
        <h2>🎯 Destination Selection</h2>
      </div>

      <div style={{ marginBottom: '16px' }}>
        <TextField
          label="Destination Site Collection URL"
          placeholder="https://tenant.sharepoint.com/sites/destinationSite"
          value={destinationUrl}
          onChange={(e, newValue) => onDestinationUrlChange(newValue || '')}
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
          disabled={!destinationUrl}
          text="Load Destination Lists"
        />

        {isLoadingLists && <Spinner size={SpinnerSize.small} label="Loading lists..." />}
      </div>

      {destinationLists.length > 0 && (
        <div style={{ marginBottom: '16px' }}>
          <Dropdown
            label="Select Destination List"
            placeholder="Choose a list..."
            options={listOptions}
            selectedKey={selectedDestinationList?.Id}
            onChange={(e, option) => {
              const list = destinationLists.find((l) => l.Id === option?.key);
              if (list) onDestinationListChange(list);
            }}
          />
          <Text style={{ marginTop: '8px', color: '#605e5c' }}>
            Note: Destination list must have same structure as source list.
          </Text>
        </div>
      )}
    </div>
  );
};
