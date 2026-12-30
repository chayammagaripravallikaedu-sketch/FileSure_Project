export type CompanyStatus =
  | 'Active'
  | 'Inactive'
  | 'Under Process of Strike Off'
  | 'Strike Off'
  | 'Dormant';

export type CompanyType =
  | 'Private Limited'
  | 'Public Limited'
  | 'One Person Company'
  | 'LLP'
  | 'Section 8 Company';

export type SortOption =
  | 'relevance'
  | 'name-asc'
  | 'name-desc'
  | 'date-desc'
  | 'date-asc';

export interface Company {
  id: number;
  companyName: string;
  cin: string;
  previousNames: string[];
  state: string;
  status: CompanyStatus;
  incorporationDate: string;
  companyType: CompanyType;
  industry: string;
  roc: string;
  authorizedCapital: number;
  paidUpCapital: number;
}

export type MatchType =
  | 'exact-cin'
  | 'exact-name'
  | 'exact-previous-name'
  | 'partial-cin'
  | 'partial-name'
  | 'partial-previous-name'
  | 'fuzzy-name'
  | 'fuzzy-previous-name'
  | 'none';

export interface SearchResultItem {
  company: Company;
  score: number; // Lower is better (0 = exact match, 1 = worst)
  matchType: MatchType;
  matchedPreviousName?: string;
}

export interface SearchFilters {
  states: string[];
  statuses: CompanyStatus[];
}
