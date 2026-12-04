// Navigation actions module for Dynamics 365

/// <reference types="xrm" />

import { DynamicsUtils } from './utils';
import { EntityMetadata, EntityMetadataCache } from '#types/global';

export class NavigationActions {
  /**
   * Get entity metadata from cache for icon determination
   */
  private static getEntityMetadata(entityLogicalName: string): EntityMetadata | null {
    try {
      const globalContext = Xrm.Utility.getGlobalContext();
      const clientUrl = globalContext.getClientUrl();
      const url = new URL(clientUrl);
      const hostname = url.hostname.toLowerCase();
      const cacheKey = `levelup_entity_metadata_${hostname}`;

      const cached = localStorage.getItem(cacheKey);
      if (!cached) {
        return null;
      }

      const parsed = JSON.parse(cached) as EntityMetadataCache;
      if (parsed && parsed.entities && parsed.timestamp) {
        return (
          parsed.entities.find(
            entity => entity.LogicalName?.toLowerCase() === entityLogicalName?.toLowerCase()
          ) || null
        );
      }
    } catch (error) {
      // Silently handle cache errors to avoid breaking navigation actions
    }
    return null;
  }

  /**
   * Get appropriate icon URL for entity
   */
  private static getEntityIconUrl(entityLogicalName: string): string | null {
    const entityMetadata = this.getEntityMetadata(entityLogicalName);

    if (entityMetadata) {
      const globalContext = Xrm.Utility.getGlobalContext();
      const clientUrl = globalContext.getClientUrl();

      // If IconSmallName is not null, use it
      if (entityMetadata.IconSmallName) {
        return `${clientUrl}/Webresources/${entityMetadata.IconSmallName}`;
      }
      // If IconSmallName is null, use ObjectTypeCode
      if (entityMetadata.ObjectTypeCode) {
        return `${clientUrl}/_imgs/svg_${entityMetadata.ObjectTypeCode}.svg`;
      }
    }

    // Fallback to default icon
    return null;
  }

  /**
   * Open a record by entity name and ID
   */
  static openRecordById(data: { entityName: string; recordId: string }): string {
    const { entityName, recordId } = data;
    if (!entityName || !recordId) {
      throw new Error('Tabellenname und Datensatz-ID sind erforderlich');
    }

    return DynamicsUtils.openPage(
      {
        entityName,
        pageType: 'entityrecord',
        parameters: { id: recordId },
      },
      `Datensatz geöffnet: ${entityName} (${recordId})`
    );
  }

  /**
   * Create a new record for specified entity
   */
  static createNewRecord(data: { entityName: string }): string {
    const { entityName } = data;
    if (!entityName) {
      throw new Error('Tabellenname ist erforderlich');
    }

    return DynamicsUtils.openPage(
      {
        entityName,
        pageType: 'entityrecord',
      },
      `Fenster für neuen ${entityName}-Datensatz geöffnet`
    );
  }

  /**
   * Open entity list view
   */
  static openEntityList(data: { entityName: string }): string {
    const { entityName } = data;
    if (!entityName) {
      throw new Error('Tabellenname ist erforderlich');
    }

    return DynamicsUtils.openPage(
      {
        entityName,
        pageType: 'entitylist',
      },
      `Liste ${entityName} geöffnet`
    );
  }

  /**
   * Open Security area
   */
  static openSecurity(): string {
    const orgSettings = Xrm.Utility.getGlobalContext().organizationSettings;
    return DynamicsUtils.openPage(
      {
        url: `https://admin.powerplatform.microsoft.com/manage/environments/${orgSettings.organizationId}/${orgSettings.bapEnvironmentId}/users`,
      },
      'Sicherheitsbereich geöffnet'
    );
  }

  /**
   * Open System Jobs
   */
  static openSystemJobs(): string {
    return DynamicsUtils.openPage(
      {
        entityName: 'asyncoperation',
        pageType: 'entitylist',
      },
      'Systemaufträge geöffnet'
    );
  }

  /**
   * Open Solutions
   */
  static openSolutions(): string {
    return DynamicsUtils.openPage(
      {
        url: `https://make.powerapps.com/environments/${Xrm.Utility.getGlobalContext().organizationSettings.bapEnvironmentId}/solutions`,
      },
      'Lösungen geöffnet'
    );
  }

  /**
   * Open Processes
   */
  static openProcesses(): string {
    return DynamicsUtils.openPage(
      {
        entityName: 'workflow',
        pageType: 'entitylist',
      },
      'Prozesse geöffnet'
    );
  }

  /**
   * Open Mailboxes
   */
  static openMailboxes(): string {
    return DynamicsUtils.openPage(
      {
        entityName: 'mailbox',
        pageType: 'entitylist',
      },
      'Postfächer geöffnet'
    );
  }

  /**
   * Open main Dynamics 365 page
   */
  static openMain(): string {
    return DynamicsUtils.openPage({}, 'Startseite geöffnet');
  }

  /**
   * Open Advanced Find
   */
  static openAdvancedFind(): string {
    return DynamicsUtils.openPage(
      {
        pageType: 'advancedfind',
      },
      'Erweiterte Suche geöffnet'
    );
  }

  /**
   * Open Mobile Client (MoCA)
   */
  static openMobileClient(): string {
    const orgUrl = DynamicsUtils.getOrganizationUrl();
    const globalContext = Xrm.Utility.getGlobalContext();
    return DynamicsUtils.openPage(
      {
        url: `${orgUrl}/nga/main.htm?org=${globalContext.organizationSettings.uniqueName}&server=${globalContext.getClientUrl()}`,
      },
      'Mobiler Client geöffnet'
    );
  }

  /**
   * Open Power Platform Admin Center for current environment
   */
  static openPowerPlatformAdmin(): string {
    try {
      const orgSettings = Xrm.Utility.getGlobalContext().organizationSettings;

      // Use bapEnvironmentId if available, otherwise fall back to generic admin center
      if (orgSettings && orgSettings.bapEnvironmentId) {
        return DynamicsUtils.openPage(
          {
            url: `https://admin.powerplatform.microsoft.com/environments/environment/${orgSettings.bapEnvironmentId}/hub`,
          },
          'Power Platform Admin Center für aktuelle Umgebung geöffnet'
        );
      } else {
        return DynamicsUtils.openPage(
          {
            url: 'https://admin.powerplatform.microsoft.com',
          },
          'Power Platform Admin Center geöffnet'
        );
      }
    } catch (error) {
      return DynamicsUtils.openPage(
        {
          url: 'https://admin.powerplatform.microsoft.com',
        },
        'Power Platform Admin Center geöffnet'
      );
    }
  }

  /**
   * Pin current view or record to side panel
   */
  static async pinToSidePanel(): Promise<string> {
    try {
      const pageInput = Xrm.Utility.getPageContext().input;
      const entityName = pageInput.entityName;

      // Get appropriate icon for the entity
      const iconUrl = this.getEntityIconUrl(entityName);
      const paneSettings: { canClose: boolean; imageSrc?: string } = {
        canClose: true,
        ...(iconUrl && { imageSrc: iconUrl }),
      };

      const pane = await Xrm.App.sidePanes.createPane(paneSettings);
      if (pageInput.pageType === 'entityrecord') {
        pane.navigate({
          pageType: pageInput.pageType,
          entityName: pageInput.entityName,
          entityId: pageInput.entityId,
        });
      } else {
        pane.navigate({
          pageType: pageInput.pageType,
          entityName: pageInput.entityName,
        });
      }

      return 'Aktuelle Seite an Seitenbereich angeheftet';
    } catch (error) {
      throw new Error(
        `Anheften an Seitenbereich fehlgeschlagen: ${error instanceof Error ? error.message : 'Unbekannter Fehler'}`
      );
    }
  }

  /**
   * Open Solutions History
   */
  static openSolutionsHistory(): string {
    return DynamicsUtils.openPage(
      {
        url: `https://make.powerapps.com/environments/${Xrm.Utility.getGlobalContext().organizationSettings.bapEnvironmentId}/solutionsHistory`,
      },
      'Lösungsverlauf geöffnet'
    );
  }
}
