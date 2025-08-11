/**
 * Test utilities for @cesarvarela/indicators
 * Simplified types and mock data generation without external dependencies
 */

export type Timeframe = '1Min' | '5Min' | '15Min' | '1Hour' | '1Day' | '1Week';

export interface Bar {
  timestamp: Date;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
  vwap?: number;
  trades?: number;
  [key: string]: any; // Allow additional properties for indicators
}

/**
 * Generates mock bar data for testing
 */
export function generateMockBars<T extends Bar = Bar>(
  startingBar: Bar,
  count: number = 30,
  timeframe: Timeframe = '1Day',
  transform?: (bar: Bar, index: number) => T
): T[] {
  const result: T[] = [];
  
  for (let i = 0; i < count; i++) {
    // Calculate new timestamp based on timeframe
    const timestamp = new Date(startingBar.timestamp);
    
    switch (timeframe) {
      case '1Min':
        timestamp.setMinutes(timestamp.getMinutes() + i);
        break;
      case '5Min':
        timestamp.setMinutes(timestamp.getMinutes() + i * 5);
        break;
      case '15Min':
        timestamp.setMinutes(timestamp.getMinutes() + i * 15);
        break;
      case '1Hour':
        timestamp.setHours(timestamp.getHours() + i);
        break;
      case '1Day':
        timestamp.setDate(timestamp.getDate() + i);
        break;
      case '1Week':
        timestamp.setDate(timestamp.getDate() + i * 7);
        break;
    }
    
    // Create base bar
    const bar: Bar = {
      ...startingBar,
      timestamp: new Date(timestamp)
    };
    
    // Apply transformation if provided
    const transformedBar = transform ? transform(bar, i) : bar as T;
    result.push(transformedBar);
  }
  
  return result;
}

/**
 * Creates a basic test bar with sensible defaults
 */
export function createTestBar(overrides?: Partial<Bar>): Bar {
  const base = {
    timestamp: new Date(),
    open: 100,
    high: 105,
    low: 95,
    close: 102,
    volume: 1000,
    vwap: 101,
    trades: 100
  };
  
  return { ...base, ...overrides };
}