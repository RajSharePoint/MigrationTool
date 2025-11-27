import * as React from 'react';
import {
  Button,
  ProgressIndicator,
  Text
} from '@fluentui/react';
import { IList, IMigrationLog } from './types/MigrationTypes';
import styles from './MigrateListItems.module.scss';

export interface IMigrationRunnerProps {
  selectedSourceList?: IList;
  selectedDestinationList?: IList;
  eligibleItemCount: number;
  isMigrating: boolean;
  migrationProgress: number;
  migrationLogs: IMigrationLog[];
  onStartMigration: () => void;
  onStopMigration: () => void;
  onContinueMigration: () => void;
  hasError: boolean;
  errorMessage?: string;
}

export const MigrationRunner: React.FC<IMigrationRunnerProps> = ({
  selectedSourceList,
  selectedDestinationList,
  eligibleItemCount,
  isMigrating,
  migrationProgress,
  migrationLogs,
  onStartMigration,
  onStopMigration,
  onContinueMigration,
  hasError,
  errorMessage
}) => {
  const isReady = selectedSourceList && selectedDestinationList && eligibleItemCount > 0;
  const progressPercentage = Math.round((migrationProgress / eligibleItemCount) * 100);
  const successCount = migrationLogs.filter(l => l.status === 'Success').length;
  const errorCount = migrationLogs.filter(l => l.status === 'Error').length;

  const downloadLog = (): void => {
    const dataStr = JSON.stringify(migrationLogs, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `migration-log-${new Date().toISOString()}.json`;
    link.click();
  };

  return (
    <div className={styles.panel}>
      <div style={{ marginBottom: '16px' }}>
        <h2>▶️ Migration Execution</h2>
      </div>

      <div style={{ marginBottom: '16px' }}>
        <Text>
          From: <strong>{selectedSourceList?.Title || 'N/A'}</strong> ({eligibleItemCount} items)
        </Text>
        <Text style={{ marginTop: '8px' }}>
          To: <strong>{selectedDestinationList?.Title || 'N/A'}</strong>
        </Text>
      </div>

      {!isMigrating && !hasError && (
        <div style={{ marginBottom: '16px' }}>
          <Button
            primary
            onClick={onStartMigration}
            disabled={!isReady}
            text="Start Migration"
          />
        </div>
      )}

      {isMigrating && (
        <div style={{ marginBottom: '16px' }}>
          <Text style={{ marginBottom: '12px' }}>
            Migration in Progress...
          </Text>
          <ProgressIndicator
            percentComplete={progressPercentage / 100}
            label={`Progress: ${migrationProgress} / ${eligibleItemCount} items (${progressPercentage}%)`}
          />
          <Text style={{ marginTop: '12px', color: '#107c10' }}>
            ✓ Success: {successCount}
          </Text>
          <Text style={{ color: '#a4373a' }}>
            ✗ Errors: {errorCount}
          </Text>

          <Button
            onClick={onStopMigration}
            text="Stop Migration"
            style={{ marginTop: '12px' }}
          />
        </div>
      )}

      {hasError && (
        <div style={{ marginBottom: '16px' }}>
          <div style={{ backgroundColor: '#fef3cd', padding: '12px', borderRadius: '4px', marginBottom: '12px' }}>
            <Text style={{ color: '#856404', fontWeight: 'bold' }}>
              ⚠️ Error occurred
            </Text>
            <Text style={{ marginTop: '8px', color: '#856404' }}>
              {errorMessage}
            </Text>
          </div>

          <div style={{ display: 'flex', gap: '12px' }}>
            <Button
              primary
              onClick={onContinueMigration}
              text="Continue"
            />
            <Button
              onClick={onStopMigration}
              text="Stop"
            />
          </div>
        </div>
      )}

      {migrationLogs.length > 0 && (
        <div style={{ marginBottom: '16px' }}>
          <Button
            onClick={downloadLog}
            text="📥 Download Log"
          />
        </div>
      )}
    </div>
  );
};
