// Form actions module for Dynamics 365 forms

/// <reference types="xrm" />

import { DynamicsUtils } from './utils';
import { WebApiClient } from './webapi-client';
import { ConfettiEffects } from './confetti-effects';
import { OptionSetData, OptionSetControl, OptionSetOption } from '#types/global';

interface Solution {
  uniquename: string;
  friendlyname: string;
  solutionid: string;
  version: string;
  ismanaged: boolean;
}

interface ExtensionInstance {
  getPreferredSolution(): Promise<Solution | null>;
  getDefaultSolution(): Promise<Solution | null>;
}

interface WorkflowProcess {
  scope_Formatted: string;
  mode_Formatted: string;
  statecode_Formatted: string;
  statuscode_Formatted: string;
  workflowid: string;
  name: string;
  description?: string;
  category: number;
  type?: number;
  mode?: number;
  scope?: number;
  statecode: number;
  statuscode?: number;
  createdon?: string;
  modifiedon?: string;
  _ownerid_value?: string;
  _ownerid_value_Formatted: string;
}

interface CustomApiProcess {
  customapiid: string;
  uniquename: string;
  displayname?: string;
  description?: string;
  bindingtype: number;
  createdon?: string;
  modifiedon?: string;
  _ownerid_value?: string;
  _ownerid_value_Formatted?: string;
}

export class FormActions {
  private extension: ExtensionInstance;

  constructor(extension: ExtensionInstance) {
    this.extension = extension;
  }

  /**
   * Get the Xrm object, handling both modern and classic mode
   */
  private getXrm(): typeof Xrm {
    if (DynamicsUtils.isFormContext()) {
      const w = this.getWindow();
      return w?.Xrm || window.Xrm;
    }

    return window.Xrm;
  }

  private getWindow() {
    const iframes = Array.from(document.querySelectorAll('iframe')).filter(function (d) {
      return d.style.visibility !== 'hidden';
    });
    if ((Xrm as unknown as XrmStatic & { Internal: { isUci(): boolean } }).Internal?.isUci()) {
      return window;
    } else if (iframes && iframes.length > 0) {
      return iframes[0].contentWindow || window;
    }
  }
  /**
   * Get user's preferred solution information or fall back to Default solution
   */
  private async getPreferredSolution(): Promise<{
    solutionId: string;
    solutionFriendlyName: string;
    usedDefaultSolution: boolean;
    notificationMessage?: string;
  }> {
    // Try to get the preferred solution using the centralized method
    const preferredSolution = await this.extension.getPreferredSolution();
    try {
      if (
        preferredSolution &&
        preferredSolution.friendlyname !== 'Common Data Services Default Solution'
      ) {
        return {
          solutionId: preferredSolution.solutionid,
          solutionFriendlyName: preferredSolution.friendlyname,
          usedDefaultSolution: false,
        };
      } else {
        throw new Error('No custom preferred solution found');
      }
    } catch (error) {
      // Fall back to Default solution using the centralized method
      try {
        const defaultSolution = await this.extension.getDefaultSolution();

        if (defaultSolution) {
          return {
            solutionId: defaultSolution.solutionid,
            solutionFriendlyName: defaultSolution.friendlyname,
            usedDefaultSolution: true,
            notificationMessage: `Keine benutzerdefinierte bevorzugte Lösung gefunden. Verwendet wird ${preferredSolution?.friendlyname ?? defaultSolution.friendlyname}. Die bevorzugte Lösung kann im Power Platform Maker Portal festgelegt werden.`,
          };
        }
      } catch (defaultError) {
        // Ultimate fallback with hardcoded Default solution ID
        // Both preferred and default solution lookup failed, using hardcoded Default solution ID
      }

      // Ultimate fallback with hardcoded Default solution ID
      return {
        solutionId: 'fd140aaf-4df4-11dd-bd17-0019b9312238',
        solutionFriendlyName: 'Default Solution',
        usedDefaultSolution: true,
        notificationMessage:
          'Keine benutzerdefinierte bevorzugte Lösung gefunden. Verwendet wird die Standardlösung. Die bevorzugte Lösung kann im Power Platform Maker Portal festgelegt werden.',
      };
    }
  }

  /**
   * Show logical names for fields, tabs, and sections
   */
  showLogicalNames(): string {
    // Display logical names for fields, tabs, and sections
    // First, clear any existing logical names to prevent duplicates
    this.clearLogicalNames();

    const xrm = this.getXrm();
    const w = this.getWindow();
    const attributes = xrm.Page.data.entity.attributes.get();
    let processedCount = 0;

    attributes.forEach((attr: Xrm.Attributes.Attribute) => {
      try {
        const logicalName = attr.getName();
        // Use default click handler that shows visual feedback
        DynamicsUtils.addClickHandlerToLogicalName(w, logicalName);
        processedCount++;
      } catch (_error) {
        // Skip fields that cause errors (e.g., virtual fields, calculated fields)
      }
    });

    return `Logische Namen als klickbare Links angezeigt (${processedCount} Felder verarbeitet) – Klick auf einen logischen Namen kopiert ihn in die Zwischenablage`;
  }

  /**
   * Clear logical names and restore original labels
   */
  clearLogicalNames(): string {
    const w = this.getWindow();
    w?.document.querySelectorAll('.levelup-logical-name').forEach(x => x.remove());
    return 'Logische Namen entfernt und ursprüngliche Bezeichnungen wiederhergestellt';
  }

  /**v
   * Enable "God Mode" - make all fields visible and editable
   */
  enableGodMode(): string {
    let unlockCount = 0;

    // Create the confetti burst effect first
    ConfettiEffects.createConfettiBurst();

    const xrm = this.getXrm();

    // Make all mandatory fields optional
    const attributes = xrm.Page.data.entity.attributes.get();
    attributes.forEach((attr: Xrm.Attributes.Attribute) => {
      if (attr.getRequiredLevel() === 'required') {
        attr.setRequiredLevel('none');
        unlockCount++;
      }
    });

    // Make all controls visible and enabled
    xrm.Page.ui.controls.forEach((control: Xrm.Controls.Control) => {
      // Cast to StandardControl to access setVisible and setDisabled
      const standardControl = control as Xrm.Controls.StandardControl;
      const wasHidden = standardControl.getVisible && !standardControl.getVisible();
      const wasDisabled = standardControl.getDisabled && standardControl.getDisabled();

      if (standardControl.setVisible) {
        standardControl.setVisible(true);
      }
      if (standardControl.setDisabled) {
        standardControl.setDisabled(false);
      }

      if (wasHidden || wasDisabled) {
        unlockCount++;
      }
    });

    // Make all tabs and sections visible
    xrm.Page.ui.tabs.forEach((tab: Xrm.Controls.Tab) => {
      const wasTabHidden = !tab.getVisible();
      tab.setVisible(true);

      if (wasTabHidden) {
        unlockCount++;
      }

      tab.sections.forEach((section: Xrm.Controls.Section) => {
        const wasSectionHidden = !section.getVisible();
        section.setVisible(true);

        if (wasSectionHidden) {
          unlockCount++;
        }
      });
    });

    return `${unlockCount} Elemente entsperrt`;
  }

  /**
   * Highlight changed fields on the form
   */
  highlightChangedFields(): string {
    // Remove existing highlights
    DynamicsUtils.removeStyles('levelup-changed-fields');

    const xrm = this.getXrm();
    const changedFields: string[] = [];

    try {
      // Get the data XML which contains only changed fields
      const dataXml = xrm.Page.data.entity.getDataXml();

      if (dataXml) {
        // Parse the XML to extract field names
        const parser = new DOMParser();
        const xmlDoc = parser.parseFromString(dataXml, 'text/xml');

        // Get the root element (entity name)
        const rootElement = xmlDoc.documentElement;

        if (rootElement) {
          // Get all child elements (these are the changed fields)
          const fieldElements = rootElement.children;

          for (let i = 0; i < fieldElements.length; i++) {
            const fieldName = fieldElements[i].tagName;
            changedFields.push(fieldName);
          }
        }
      }
    } catch (_error) {
      // If XML parsing fails, fall back to the attribute-level change detection
      DynamicsUtils.showToast(
        'Daten-XML konnte nicht gelesen werden, Prüfung erfolgt über Attribute',
        'info'
      );
      // Fallback to the old method if XML parsing fails
      const attributes = xrm.Page.data.entity.attributes.get();
      attributes.forEach((attr: Xrm.Attributes.Attribute) => {
        if (attr.getIsDirty && attr.getIsDirty()) {
          changedFields.push(attr.getName());
        }
      });
    }

    if (changedFields.length > 0) {
      // Create individual styles for each field to avoid selector conflicts
      const styles = changedFields
        .map(field => {
          return `
                #${field}_c, [data-id="${field}"] {
                    position: relative !important;
                    border-left: 4px solid #E10023 !important;
                    background: linear-gradient(90deg, rgba(225, 0, 35, 0.05) 0%, transparent 100%) !important;
                    box-shadow: 0 0 0 1px rgba(225, 0, 35, 0.2) !important;
                    border-radius: 0 !important;
                    transition: all 0.2s ease !important;
                }

                #${field}_c:hover, [data-id="${field}"]:hover {
                    box-shadow: 0 0 0 1px rgba(225, 0, 35, 0.4) !important;
                    background: linear-gradient(90deg, rgba(225, 0, 35, 0.08) 0%, transparent 100%) !important;
                }

                #${field}_c::before, [data-id="${field}"]::before {
                    content: '●' !important;
                    position: absolute !important;
                    top: 8px !important;
                    right: 8px !important;
                    color: #E10023 !important;
                    font-size: 8px !important;
                    opacity: 0.7 !important;
                    pointer-events: none !important;
                    z-index: 1000 !important;
                }`;
        })
        .join('\n');

      DynamicsUtils.addStyles('levelup-changed-fields', styles);
    }

    return `${changedFields.length} geänderte Felder hervorgehoben`;
  }

  /**
   * Get current record URL
   */
  getRecordUrl(): string {
    const xrm = this.getXrm();
    const entityName = xrm.Page.data.entity.getEntityName();
    const recordId = xrm.Page.data.entity.getId().replace(/[{}]/g, '');
    const orgUrl = DynamicsUtils.getOrganizationUrl();

    const recordUrl = `${orgUrl}/main.aspx?etn=${entityName}&id=${recordId}&pagetype=entityrecord`;

    // Show in a text dialog with copy functionality
    DynamicsUtils.showTextDialog('Datensatz-URL', recordUrl);
    return recordUrl;
  }

  /**
   * Get current record ID
   */
  getRecordId(): string {
    const xrm = this.getXrm();
    const recordId = xrm.Page.data.entity.getId().replace(/[{}]/g, '');
    DynamicsUtils.showTextDialog('Datensatz-ID', recordId);
    return recordId;
  }

  /**
   * Open current record in Web API
   */
  openWebApiRecord(): string {
    const xrm = this.getXrm();
    const entityName = xrm.Page.data.entity.getEntityName();
    const recordId = xrm.Page.data.entity.getId().replace(/[{}]/g, '');
    const orgUrl = DynamicsUtils.getOrganizationUrl();

    const webApiUrl = `${orgUrl}/api/data/v9.0/${DynamicsUtils.getEntityCollectionName(entityName)}(${recordId})`;
    Xrm.Navigation.openUrl(webApiUrl);

    return 'Datensatz in Web API in neuem Tab geöffnet';
  }

  /**
   * Refresh all subgrids on the form
   */
  refreshAllSubgrids(): string {
    const xrm = this.getXrm();
    let refreshedCount = 0;
    xrm.Page.ui.controls.forEach((control: Xrm.Controls.Control) => {
      if (control.getControlType && control.getControlType() === 'subgrid') {
        const subgridControl = control as Xrm.Controls.GridControl;
        if (subgridControl.refresh) {
          subgridControl.refresh();
          refreshedCount++;
        }
      }
    });

    return `${refreshedCount} Unterraster aktualisiert`;
  }

  /**
   * Show option set values in a popup table with enhanced performance for large datasets
   */
  showOptionSetValues(): string {
    const xrm = this.getXrm();
    // Get all optionset controls and their options
    const optionsetData: OptionSetData[] = xrm.Page.getControl()
      .filter((x: Xrm.Controls.Control) => x.getControlType() === 'optionset')
      .map((x: Xrm.Controls.Control) => {
        const optionsetControl = x as OptionSetControl;
        return {
          name: optionsetControl.getName(),
          options: optionsetControl.getOptions(),
        };
      });

    if (optionsetData.length === 0) {
      return 'Keine OptionSet-Steuerelemente auf diesem Formular gefunden';
    }

    // Create separate tables for each optionset
    const tables = optionsetData.map(control => {
      const rows = control.options
        ? control.options.map((option: OptionSetOption) => [
            option.text || 'N/A',
            option.value === null ||
            option.value === undefined ||
            Number.isNaN(option.value) ||
            String(option.value) === 'NaN'
              ? '-'
              : String(option.value),
          ])
        : [];

      return {
        title: `${control.name}`,
        description: `${rows.length} Option(en) verfügbar`,
        headers: ['OptionSet-Name', 'OptionSet-Wert'],
        rows: rows,
      };
    });

    // Use dual-pane layout for multiple optionsets (> 1)
    const layoutMode = optionsetData.length > 1 ? 'dual-pane' : 'standard';

    // Show popup with dual-pane layout for better navigation
    DynamicsUtils.createMuiPopup({
      id: 'levelup-optionset-popup',
      title: `OptionSet-Werte (${optionsetData.length} Steuerelemente)`,
      tables: tables,
      layoutMode: layoutMode,
      showOpenInNewTab: true,
    });

    return `${optionsetData.length} OptionSet-Steuerelement(e) gefunden`;
  }

  /**
   * Clone current record
   */
  async cloneRecord(): Promise<string> {
    const xrm = this.getXrm();
    const entityName = xrm.Page.data.entity.getEntityName();

    // Get all field values to pass as parameters
    const parameters: Record<string, string> = {};
    const attributes = xrm.Page.data.entity.attributes
      .get()
      .filter(
        a =>
          a.getName() !== 'createdon' &&
          a.getName() !== 'modifiedon' &&
          a.getName() !== 'createdby' &&
          a.getName() !== 'modifiedby' &&
          a.getName() !== 'ownerid'
      );

    attributes.forEach((attr: Xrm.Attributes.Attribute) => {
      const value = attr.getValue();
      if (value) {
        const attributeName = attr.getName();
        if (attr.getAttributeType() === 'lookup' && Array.isArray(value) && value.length > 0) {
          const lookupValue = value as Xrm.LookupValue[];
          parameters[attributeName] = lookupValue[0].id;
          parameters[`${attributeName}name`] = lookupValue[0].name ?? '';
          parameters[`${attributeName}type`] = lookupValue[0].entityType;
        } else {
          parameters[attributeName] = String(value);
        }
      }
    });
    await Xrm.Navigation.openForm({ entityName: entityName, openInNewWindow: true }, parameters);

    return 'Datensatz in neuem Fenster geklont';
  }

  /**
   * Refresh form without saving and disable auto-save
   */
  async refreshWithoutSave(): Promise<string> {
    const xrm = this.getXrm();
    // Remove any existing changed field highlights
    DynamicsUtils.removeStyles('levelup-changed-fields');

    await xrm.Page.data.refresh(false);
    xrm.Page.data.entity.addOnSave((econtext: Xrm.Events.SaveEventContext) => {
      const eventArgs = econtext.getEventArgs();
      if (eventArgs.getSaveMode() === 70 || eventArgs.getSaveMode() === 2) {
        eventArgs.preventDefault();
      }
    });
    Xrm.Navigation.openAlertDialog({
      title: 'Information',
      text: 'Formular ohne Speichern aktualisiert. Automatisches Speichern deaktiviert.',
    });
    return 'Formular aktualisiert, automatisches Speichern deaktiviert';
  }

  /**
   * Show all field logical names with their current values in a popup table
   */
  async showAllFields(): Promise<string> {
    const xrm = this.getXrm();
    try {
      const entityLogicalName = xrm.Page.data.entity.getEntityName();
      const recordId = xrm.Page.data.entity.getId().replace(/[{}]/g, '');
      const collection = DynamicsUtils.getEntityCollectionName(entityLogicalName);
      const webApiClient = WebApiClient.getInstance();

      // Retrieve full record with annotations to get formatted values
      const record = await webApiClient.retrieveRecord(collection, recordId);

      const rows: string[][] = [];
      const processedFields = new Set<string>();

      // Simply iterate through all record properties
      Object.keys(record).forEach(key => {
        try {
          // Skip annotation keys and already processed fields
          if (key.includes('@') || processedFields.has(key)) {
            return;
          }

          const value = (record as unknown as Record<string, unknown>)[key];
          let displayValue = '';

          if (value === null || value === undefined) {
            displayValue = '[NULL]';
          } else if (value === '') {
            displayValue = '[LEERER STRING]';
          } else if (value instanceof Date) {
            // Handle Date objects
            displayValue = value.toISOString();
          } else if (typeof value === 'object') {
            // Handle other objects but avoid double quotes for simple values
            if (Array.isArray(value)) {
              displayValue = value.length === 0 ? '[leeres Array]' : value.join(', ');
            } else {
              // For objects, check if it's a simple value wrapped in quotes
              const stringified = JSON.stringify(value);
              // If it's a quoted string, remove the outer quotes
              if (
                stringified.startsWith('"') &&
                stringified.endsWith('"') &&
                stringified.length > 2
              ) {
                displayValue = stringified.slice(1, -1); // Remove outer quotes
              } else {
                displayValue = stringified;
              }
            }
          } else if (typeof value === 'string') {
            // If it's already a string, don't add extra quotes
            displayValue = value;
          } else {
            displayValue = String(value);
          }

          // Add all fields regardless of value
          rows.push([key, displayValue]);
        } catch (e) {
          rows.push([key, '[Fehler beim Lesen des Werts]']);
        }
      });

      // Sort rows by field name (case-insensitive) for predictable ordering
      rows.sort((a, b) => a[0].localeCompare(b[0], undefined, { sensitivity: 'base' }));

      DynamicsUtils.createMuiPopup({
        id: 'levelup-all-fields-popup',
        title: `Alle Felder (${rows.length})`,
        tables: [
          {
            title: 'Feldwerte (Web API)',
            headers: ['Feldname', 'Feldwert'],
            description: `${rows.length} Feld(er) über Web API für ${entityLogicalName} abgerufen`,
            rows,
          },
        ],
        layoutMode: 'standard',
        enableSearch: true,
        showOpenInNewTab: true,
      });

      return `${rows.length} Feld(er) aus Web API angezeigt`;
    } catch (error) {
      DynamicsUtils.showToast('Fehler beim Abrufen der Felder über Web API', 'error');
      return 'Felder konnten nicht über Web API abgerufen werden';
    }
  }

  /**
   * Open the Power Platform form editor for the current record
   */
  async openFormEditor(): Promise<string> {
    const xrm = this.getXrm();
    try {
      const entityName = xrm.Page.data.entity.getEntityName();
      const environmentId = Xrm.Utility.getGlobalContext().organizationSettings.bapEnvironmentId;

      // Get solution information using the reusable method
      const solutionInfo = await this.getPreferredSolution();

      if (solutionInfo.usedDefaultSolution && solutionInfo.notificationMessage) {
        DynamicsUtils.showToast(solutionInfo.notificationMessage, 'info');
      }

      const formId = xrm.Page.ui.formSelector.getCurrentItem().getId();
      const formEditorUrl = `https://make.powerapps.com/e/${environmentId}/s/${solutionInfo.solutionId}/entity/${entityName}/form/edit/${formId}`;

      // Open the form editor in a new tab
      Xrm.Navigation.openUrl(formEditorUrl);

      // Return success message
      let successMessage = `Formular-Editor für ${entityName} in Lösung geöffnet: ${solutionInfo.solutionFriendlyName}`;
      if (solutionInfo.usedDefaultSolution && solutionInfo.notificationMessage) {
        successMessage += ` (${solutionInfo.notificationMessage})`;
      }

      return successMessage;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unbekannter Fehler';
      DynamicsUtils.showToast(
        `Formular-Editor konnte nicht geöffnet werden: ${errorMessage}`,
        'error'
      );
      throw new Error(`Formular-Editor konnte nicht geöffnet werden: ${errorMessage}`);
    }
  }

  /**
   * Show table processes (workflows, business rules, BPFs, custom APIs, actions) in a dual-pane dialog
   */
  async showTableProcesses(): Promise<string> {
    const xrm = this.getXrm();
    try {
      const webApiClient = WebApiClient.getInstance();
      const entityName = xrm.Page.data.entity.getEntityName();
      const environmentId = Xrm.Utility.getGlobalContext().organizationSettings.bapEnvironmentId;

      // Get solution information using the reusable method
      const solutionInfo = await this.getPreferredSolution();

      // Fetch all workflows for this entity in one call
      const workflowsResponse = await webApiClient.retrieveMultiple('workflows', {
        filter: `primaryentity eq '${entityName}' and statecode eq 1`,
        select: [
          'workflowid',
          'name',
          'description',
          'category',
          'type',
          'mode',
          'scope',
          'statecode',
          'statuscode',
          'createdon',
          'modifiedon',
          '_ownerid_value',
        ],
        orderBy: ['name asc'],
      });

      // Fetch custom APIs separately since they're in a different entity
      const customApisResponse = await webApiClient.retrieveMultiple('customapis', {
        filter: `bindingtype eq 1 and boundentitylogicalname eq '${entityName}'`,
        select: [
          'customapiid',
          'uniquename',
          'displayname',
          'description',
          'bindingtype',
          'createdon',
          'modifiedon',
          '_ownerid_value',
        ],
        orderBy: ['uniquename asc'],
      });

      const allWorkflows = workflowsResponse.value || [];
      const allCustomApis = customApisResponse.value || [];

      // Define process type configurations with their respective URL patterns
      const processTypes = [
        {
          title: 'Echtzeit-Workflows',
          filter: (w: WorkflowProcess) => w.category === 0 && w.type === 1 && w.mode === 1,
          urlType: 'classicworkflow', // Uses classic Dynamics URL
        },
        {
          title: 'Hintergrund-Workflows',
          filter: (w: WorkflowProcess) => w.category === 0 && w.type === 1 && w.mode === 0,
          urlType: 'classicworkflow', // Uses classic Dynamics URLv
        },
        {
          title: 'Flows',
          filter: (w: WorkflowProcess) => w.category === 5 && w.type === 1,
          urlType: 'flow', // Modern flows use Power Automate portal
        },
        {
          title: 'Geschäftsregeln',
          filter: (w: WorkflowProcess) => w.category === 2,
          urlType: 'businessrule',
        },
        {
          title: 'Geschäftsprozessflüsse',
          filter: (w: WorkflowProcess) => w.category === 4,
          urlType: 'classicworkflow', // Uses classic Dynamics URL
        },
        {
          title: 'Aktionen',
          filter: (w: WorkflowProcess) => w.category === 3,
          urlType: 'classicworkflow', // Uses classic Dynamics URL
        },
      ];

      const tables = [];
      let totalProcesses = 0;

      // Create tables for workflow-based processes
      processTypes.forEach(processType => {
        const processes = allWorkflows.filter(processType.filter);
        totalProcesses += processes.length;

        const rows = processes.map((process: WorkflowProcess) => {
          const name = process.name || 'N/A';
          const description = process.description || 'Keine Beschreibung';

          // Generate the correct URL based on process type
          let makerUrl: string;
          const orgUrl = DynamicsUtils.getOrganizationUrl();

          if (processType.urlType === 'flow') {
            // Modern flows and BPFs use Power Automate portal
            makerUrl = `https://make.powerautomate.com/environments/${environmentId}/solutions/${solutionInfo.solutionId}/flows/${process.workflowid}/details?utm_source=levelup_extension`;
          } else if (processType.urlType === 'businessrule') {
            // Business rules use classic Dynamics URL
            makerUrl = `${orgUrl}/tools/systemcustomization/businessrules/businessRulesDesigner.aspx?BRlaunchpoint=BRGrid&appSolutionId=%7B${solutionInfo.solutionId}%7D&id=%7B${process.workflowid}%7D`;
          } else {
            // Workflows and Actions use classic Dynamics URL
            makerUrl = `${orgUrl}/sfa/workflow/edit.aspx?appSolutionId=%7b${solutionInfo.solutionId}%7d&id=%7b${process.workflowid}%7d`;
          }

          const nameWithLink = `<a href="${makerUrl}" target="_blank" style="color: #E10023; text-decoration: none; font-weight: 500;">${name}</a>`;

          // Format status based on process type
          let status = '';
          if (
            processType.title === 'Echtzeit-Workflows' ||
            processType.title === 'Hintergrund-Workflows'
          ) {
            status = process.statecode_Formatted;
          } else if (processType.title === 'Geschäftsregeln') {
            status = `${process.statecode_Formatted} (${process.scope_Formatted})`;
          } else {
            status = process.statuscode_Formatted;
          }

          const owner = process._ownerid_value_Formatted || 'N/A';

          return [nameWithLink, description, status, owner];
        });

        tables.push({
          title: processType.title,
          description: `${processes.length} ${processType.title} gefunden`,
          headers: ['Name', 'Beschreibung', 'Status', 'Besitzer'],
          rows,
          allowHtmlInColumns: [0], // Allow HTML in the Name column
        });
      });

      // Add Custom APIs table
      totalProcesses += allCustomApis.length;
      const customApiRows = await Promise.all(
        allCustomApis.map(async (api: CustomApiProcess) => {
          const name = api.uniquename || api.displayname || 'N/A';
          const description = api.description || 'Keine Beschreibung';

          // Custom APIs use classic Dynamics URL pattern
          const orgUrl = DynamicsUtils.getOrganizationUrl();
          const appProperties = await Xrm.Utility.getGlobalContext().getCurrentAppProperties();
          const makerUrl = `${orgUrl}/main.aspx?appid=${appProperties.appId}&forceUCI=1&newWindow=true&pagetype=entityrecord&etn=customapi&id=${api.customapiid}`;
          const nameWithLink = `<a href="${makerUrl}" target="_blank" style="color: #E10023; text-decoration: none; font-weight: 500;">${name}</a>`;

          const status = `Aktiv (${api.bindingtype === 1 ? 'Tabelle' : 'Global'})`;
          const owner = api._ownerid_value_Formatted || 'N/A';

          return [nameWithLink, description, status, owner];
        })
      );

      tables.push({
        title: 'Custom APIs',
        description: `${allCustomApis.length} Custom APIs gefunden`,
        headers: ['Name', 'Beschreibung', 'Status', 'Besitzer'],
        rows: customApiRows,
        allowHtmlInColumns: [0], // Allow HTML in the Name column
      });

      // If no processes were found at all, show a friendly alert and return
      if (totalProcesses === 0) {
        Xrm.Navigation.openAlertDialog({
          title: 'Keine Prozesse gefunden',
          text: `Für ${entityName} wurden keine Workflows, Geschäftsregeln, Flows, Geschäftsprozessflüsse, Aktionen oder Custom APIs gefunden.`,
        });

        return `Keine Prozesse für ${entityName} vorhanden`;
      }

      // Use dual-pane layout for better navigation
      DynamicsUtils.createMuiPopup({
        id: 'levelup-table-processes-popup',
        title: `Tabellenprozesse für ${entityName} (${totalProcesses} gesamt)`,
        tables,
        layoutMode: 'dual-pane',
        showOpenInNewTab: true,
        enableSearch: true,
      });

      return `${totalProcesses} Prozesse in ${tables.length} Kategorien für ${entityName} gefunden. Klick auf einen Prozessnamen öffnet ihn im Power Apps Maker Portal (${solutionInfo.solutionFriendlyName}).`;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unbekannter Fehler';
      DynamicsUtils.showToast(
        `Tabellenprozesse konnten nicht geladen werden: ${errorMessage}`,
        'error'
      );
      throw new Error(`Tabellenprozesse konnten nicht geladen werden: ${errorMessage}`);
    }
  }
}
