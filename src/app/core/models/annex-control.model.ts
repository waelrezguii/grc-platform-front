import { AnnexControl } from './shared-interfaces';

/**
 * Represents an ISO 27001 Annex A control
 */
// Export the interface from shared-interfaces
export type { AnnexControl } from './shared-interfaces';

/**
 * Interface for AnnexControl statistics
 */
export interface AnnexControlStats {
  categoryCounts: { [category: string]: number };
  totalControls: number;
}

/**
 * Helper functions for displaying ISO versions
 */
export const ISO_VERSIONS = {
  ISO_27001_2013: "ISO/IEC 27001:2013",
  ISO_27001_2022: "ISO/IEC 27001:2022"
};

/**
 * Get a formatted display string for a control ID
 */
export function formatAnnexControlId(annexId: string): string {
  return annexId;
}

/**
 * Sort Annex controls by their ID
 */
export function sortAnnexControlsByAnnexId(controls: AnnexControl[]): AnnexControl[] {
  return [...controls].sort((a, b) => {
    // Extract numeric parts from annex IDs for proper numeric sorting
    const aMatch = a.annexId.match(/A\.(\d+)\.(\d+)\.?(\d*)/);
    const bMatch = b.annexId.match(/A\.(\d+)\.(\d+)\.?(\d*)/);
    
    if (aMatch && bMatch) {
      const aPrimary = parseInt(aMatch[1]);
      const bPrimary = parseInt(bMatch[1]);
      
      if (aPrimary !== bPrimary) {
        return aPrimary - bPrimary;
      }
      
      const aSecondary = parseInt(aMatch[2]);
      const bSecondary = parseInt(bMatch[2]);
      
      if (aSecondary !== bSecondary) {
        return aSecondary - bSecondary;
      }
      
      const aTertiary = aMatch[3] ? parseInt(aMatch[3]) : 0;
      const bTertiary = bMatch[3] ? parseInt(bMatch[3]) : 0;
      
      return aTertiary - bTertiary;
    }
    
    // Fall back to string comparison if regex fails
    return a.annexId.localeCompare(b.annexId);
  });
}

/**
 * Get unique categories from an array of controls
 */
export function getUniqueCategories(controls: AnnexControl[]): string[] {
  return [...new Set(controls.map(control => control.controlCategory))];
}