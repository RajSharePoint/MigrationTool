import { HttpClient, IHttpClientOptions } from '@microsoft/sp-http';
import { IList, IListItem, IMigrationFilter } from '../components/types/MigrationTypes';

export class SharePointListService {
  private httpClient: HttpClient;

  constructor(httpClient: HttpClient) {
    this.httpClient = httpClient;
  }

  /**
   * Get all lists from a site collection
   */
  public async getLists(siteUrl: string): Promise<IList[]> {
    const url = `${this.normalizeSiteUrl(siteUrl)}/_api/web/lists?$filter=BaseType eq 0&$select=Id,Title,BaseType`;
    const options: IHttpClientOptions = {
    headers: {
      'Accept': 'application/json;odata=nometadata',
      'Content-Type': 'application/json'
    }
  };
    try {
      const response = await this.httpClient.get(url, HttpClient.configurations.v1, options);
      if (!response.ok) {
        throw new Error(`Failed to fetch lists: ${response.statusText}`);
      }
      const data = await response.json();
      return data.value as IList[];
    } catch (error) {
      console.error('Error fetching lists:', error);
      throw error;
    }
  }

  /**
   * Get eligible items count based on filters
   */
  public async getEligibleItemCount(
    siteUrl: string,
    listId: string,
    filters: IMigrationFilter
  ): Promise<number> {
    const url = `${this.normalizeSiteUrl(siteUrl)}/_api/web/lists('${listId}')/items?$top=1`;
    const options: IHttpClientOptions = {
    headers: {
      'Accept': 'application/json;odata=nometadata',
      'Content-Type': 'application/json'
    }
  };
    try {
      const response = await this.httpClient.get(url, HttpClient.configurations.v1, options);
      if (!response.ok) {
        throw new Error(`Failed to count items: ${response.statusText}`);
      }
      const data = await response.json();
      return data.value?.length || 0;
    } catch (error) {
      console.error('Error counting items:', error);
      throw error;
    }
  }

  /**
   * Get items from list with filters
   */
  public async getItems(
    siteUrl: string,
    listId: string,
    filters: IMigrationFilter,
    top: number = 5000
  ): Promise<IListItem[]> {
    let url = `${this.normalizeSiteUrl(siteUrl)}/_api/web/lists('${listId}')/items?$top=${top}`;
    
    const filterParts: string[] = [];
    
    if (filters.itemIdFrom !== undefined) {
      filterParts.push(`Id ge ${filters.itemIdFrom}`);
    }
    if (filters.createdDateFrom) {
      filterParts.push(`Created ge datetime'${filters.createdDateFrom}'`);
    }
    if (filters.modifiedDateFrom) {
      filterParts.push(`Modified ge datetime'${filters.modifiedDateFrom}'`);
    }
    
    if (filterParts.length > 0) {
      url += `&$filter=${filterParts.join(' and ')}`;
    }

    try {
      const response = await this.httpClient.get(url, HttpClient.configurations.v1);
      if (!response.ok) {
        throw new Error(`Failed to fetch items: ${response.statusText}`);
      }
      const data = await response.json();
      return data.value as IListItem[];
    } catch (error) {
      console.error('Error fetching items:', error);
      throw error;
    }
  }

  /**
   * Create item in destination list
   */
  public async createItem(
    siteUrl: string,
    listId: string,
    item: Partial<IListItem>
  ): Promise<IListItem> {
    const url = `${this.normalizeSiteUrl(siteUrl)}/_api/web/lists('${listId}')/items`;
    
    const options: IHttpClientOptions = {
      headers: {
        'Accept': 'application/json',
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(item)
    };

    try {
      const response = await this.httpClient.post(url, HttpClient.configurations.v1, options);
      if (!response.ok) {
        throw new Error(`Failed to create item: ${response.statusText}`);
      }
      return await response.json();
    } catch (error) {
      console.error('Error creating item:', error);
      throw error;
    }
  }

  /**
   * Validate list exists at destination
   */
  public async validateList(siteUrl: string, listId: string): Promise<boolean> {
    const url = `${this.normalizeSiteUrl(siteUrl)}/_api/web/lists('${listId}')?$select=Id`;
    
    try {
      const response = await this.httpClient.get(url, HttpClient.configurations.v1);
      return response.ok;
    } catch (error) {
      console.error('Error validating list:', error);
      return false;
    }
  }

  /**
   * Normalize site URL (remove trailing slashes)
   */
  private normalizeSiteUrl(url: string): string {
    return url.replace(/\/$/, '');
  }
}
