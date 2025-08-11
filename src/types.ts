/**
 * Minimal interfaces for indicators that require specific fields
 * Most indicators don't need these - they work on any object with numeric fields
 */

/**
 * Interface for bars with OHLC (Open, High, Low, Close) data
 * Required by: ATR, Donchian Channel
 */
export interface OHLCBar {
    open: number;
    high: number;
    low: number;
    close: number;
}

/**
 * Interface for bars with volume data
 * Required by: OBV, Volume-based indicators
 */
export interface VolumeBar {
    volume: number;
}

/**
 * Convenience interface combining OHLC and Volume
 * Common format for most financial data
 */
export interface OHLCVBar extends OHLCBar, VolumeBar {}

/**
 * Type for indicator field names
 * Helps with type inference when specifying which field to use
 */
export type IndicatorField<T> = keyof T | ((item: T) => number);