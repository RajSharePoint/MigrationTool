import * as React from 'react';
import { Text } from '@fluentui/react';
import { IMigrationLog } from './types/MigrationTypes';
import styles from './MigrateListItems.module.scss';

export interface ILogViewerProps {
  logs: IMigrationLog[];
}

export const LogViewer: React.FC<ILogViewerProps> = ({ logs }) => {
  if (logs.length === 0) return null;

  return (
    <div className={styles.panel}>
      <div style={{ marginBottom: '16px' }}>
        <h2>📋 Migration Log</h2>
      </div>

      <div style={{ maxHeight: '300px', overflowY: 'auto', border: '1px solid #e1e1e1', padding: '12px' }}>
        {logs.map((log, idx) => (
          <div key={idx} style={{ marginBottom: '12px', paddingBottom: '12px', borderBottom: '1px solid #d0d0d0' }}>
            <Text style={{ fontWeight: 'bold' }}>
              Item ID: {log.itemId} - {log.status === 'Success' ? '✓' : '✗'} {log.status}
            </Text>
            <Text style={{ color: '#605e5c', marginTop: '4px', fontSize: '12px' }}>
              {new Date(log.timestamp).toLocaleTimeString()}
            </Text>
            {log.errorMessage && (
              <Text style={{ color: '#a4373a', marginTop: '4px', fontSize: '12px' }}>
                {log.errorMessage}
              </Text>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};
