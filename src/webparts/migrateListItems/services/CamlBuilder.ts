import { IMigrationFilter } from '../components/types/MigrationTypes';

export class CamlBuilder {
  /**
   * Build CAML Where clause from filters
   */
  public static buildWhereClause(filters: IMigrationFilter): string {
    const conditions: string[] = [];

    if (filters.itemIdFrom !== undefined) {
      conditions.push(`<Gt><FieldRef Name="ID"/><Value Type="Counter">${filters.itemIdFrom}</Value></Gt>`);
    }

    if (filters.createdDateFrom) {
      conditions.push(
        `<Geq><FieldRef Name="Created"/><Value Type="DateTime" IncludeTimeValue="TRUE">${filters.createdDateFrom}</Value></Geq>`
      );
    }

    if (filters.modifiedDateFrom) {
      conditions.push(
        `<Geq><FieldRef Name="Modified"/><Value Type="DateTime" IncludeTimeValue="TRUE">${filters.modifiedDateFrom}</Value></Geq>`
      );
    }

    if (conditions.length === 0) {
      return '';
    }

    if (conditions.length === 1) {
      return `<Where>${conditions[0]}</Where>`;
    }

    let where = conditions[0];
    for (let i = 1; i < conditions.length; i++) {
      where = `<And>${where}${conditions[i]}</And>`;
    }
    return `<Where>${where}</Where>`;
  }

  /**
   * Build complete CAML query XML
   */
  public static buildQuery(filters: IMigrationFilter, rowLimit: number = 5000): string {
    const whereClause = this.buildWhereClause(filters);
    return `
      <View>
        <ViewFields>
          <FieldRef Name="ID"/>
          <FieldRef Name="Title"/>
        </ViewFields>
        ${whereClause}
        <RowLimit>${rowLimit}</RowLimit>
      </View>
    `;
  }
}
