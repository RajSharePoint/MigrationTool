export interface IList {
  Id: string;
  Title: string;
  BaseType: number;
}

export interface IListItem {
  Id: number;
  Title?: string;
  [key: string]: unknown;
}

export interface IMigrationFilter {
  createdDateFrom?: string;
  modifiedDateFrom?: string;
  itemIdFrom?: number;
}

export interface IMigrationLog {
  itemId: number;
  status: 'Success' | 'Error' | 'Pending';
  errorMessage?: string;
  timestamp: string;
}

export interface IMigrationState {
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
  totalItems: number;
  migrationLogs: IMigrationLog[];
}
