declare module '../../ai-pricing/pricingStrategy' {
  import { PricingSuggestion } from '../types/models';
  export function generatePriceSuggestionsFromDb(): Promise<PricingSuggestion[]>;
}

declare module '../../ai-pricing/awaiClient' {
  export interface AwaiApiStatus {
    connected: boolean;
    message: string;
    lastCheck?: Date;
  }
  export function getAwaiApiStatus(): Promise<AwaiApiStatus>;
}
