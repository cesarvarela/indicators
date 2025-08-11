import { describe, test, expect, beforeEach } from 'vitest';
import * as indicators from '../src';
import { generateMockBars, createTestBar, Bar } from './test-utils';

describe('Indicators', () => {
    let bars: Bar[];

    beforeEach(() => {
        const baseBar = createTestBar();
        
        // Generate 30 bars with an uptrend pattern
        bars = generateMockBars(baseBar, 30, '1Day', (bar, index) => ({
            ...bar,
            open: 100 + index * 1.5,
            high: 105 + index * 1.5,
            low: 95 + index * 1.5,
            close: 102 + index * 1.5,
            volume: 1000 + index * 100,
            trades: 100 + index * 10,
            vwap: 101 + index * 1.5
        }));
    });

    describe('RSI', () => {
        test('should calculate RSI values correctly', () => {
            const period = 14;
            const barsWithRSI = indicators.rsi(bars, period);
            
            // First (period-1) values should be undefined
            for (let i = 0; i < period - 1; i++) {
                expect(barsWithRSI[i].rsiClose).toBeUndefined();
            }
            
            // Remaining values should be defined
            for (let i = period - 1; i < bars.length; i++) {
                expect(barsWithRSI[i].rsiClose).toBeDefined();
                expect(typeof barsWithRSI[i].rsiClose).toBe('number');
            }
            
            // In an uptrend, RSI values should be high (above 50)
            const lastRSI = barsWithRSI[barsWithRSI.length - 1].rsiClose;
            expect(lastRSI).toBeGreaterThan(50);
        });
    });

    describe('SMA', () => {
        test('should calculate SMA values correctly', () => {
            const period = 10;
            const barsWithSMA = indicators.sma(bars, 'close', 'sma10', period);
            
            // First (period-1) values should be undefined
            for (let i = 0; i < period - 1; i++) {
                expect(barsWithSMA[i].sma10).toBeUndefined();
            }
            
            // Remaining values should be defined
            for (let i = period - 1; i < bars.length; i++) {
                expect(barsWithSMA[i].sma10).toBeDefined();
                expect(typeof barsWithSMA[i].sma10).toBe('number');
            }
            
            // Verify SMA calculation for a specific point
            const index = 15;
            const expectedSMA = bars.slice(index - period + 1, index + 1)
                .reduce((sum, bar) => sum + bar.close, 0) / period;
            expect(barsWithSMA[index].sma10).toBeCloseTo(expectedSMA, 5);
        });
    });

    describe('Bollinger Bands', () => {
        test('should calculate Bollinger Bands correctly', () => {
            const period = 20;
            const stdDev = 2;
            const barsWithBB = indicators.bollingerBands(bars, 'close', period, stdDev);
            
            // First (period-1) values should be undefined
            for (let i = 0; i < period - 1; i++) {
                expect(barsWithBB[i].middleBand).toBeUndefined();
                expect(barsWithBB[i].upperBand).toBeUndefined();
                expect(barsWithBB[i].lowerBand).toBeUndefined();
            }
            
            // Remaining values should be defined
            for (let i = period - 1; i < bars.length; i++) {
                expect(barsWithBB[i].middleBand).toBeDefined();
                expect(barsWithBB[i].upperBand).toBeDefined();
                expect(barsWithBB[i].lowerBand).toBeDefined();
                
                // Upper band should be greater than middle band
                expect(barsWithBB[i].upperBand).toBeGreaterThan(barsWithBB[i].middleBand);
                
                // Lower band should be less than middle band
                expect(barsWithBB[i].lowerBand).toBeLessThan(barsWithBB[i].middleBand);
                
                // Middle band should be the SMA of close prices
                const expectedSMA = bars.slice(i - period + 1, i + 1)
                    .reduce((sum, bar) => sum + bar.close, 0) / period;
                expect(barsWithBB[i].middleBand).toBeCloseTo(expectedSMA, 5);
                
                // Check bbWidth and bbPercent if they exist
                if (barsWithBB[i].bbWidth !== undefined) {
                    expect(typeof barsWithBB[i].bbWidth).toBe('number');
                }
                
                if (barsWithBB[i].bbPercent !== undefined) {
                    expect(typeof barsWithBB[i].bbPercent).toBe('number');
                }
            }
        });
    });

    describe('MACD', () => {
        test('should calculate MACD values correctly', () => {
            const fastPeriod = 12;
            const slowPeriod = 26;
            const signalPeriod = 9;
            const barsWithMACD = indicators.macd(bars, 'close', fastPeriod, slowPeriod, signalPeriod);
            
            // Check if MACD line is defined after slowPeriod
            for (let i = slowPeriod - 1; i < bars.length; i++) {
                expect(barsWithMACD[i].macdLine).toBeDefined();
                expect(typeof barsWithMACD[i].macdLine).toBe('number');
            }
            
            // Check if signal line is defined after slowPeriod + signalPeriod
            for (let i = slowPeriod + signalPeriod - 1; i < bars.length; i++) {
                expect(barsWithMACD[i].signalLine).toBeDefined();
                expect(barsWithMACD[i].histogram).toBeDefined();
                
                // Histogram should be MACD line minus signal line
                expect(barsWithMACD[i].histogram).toBeCloseTo(
                    barsWithMACD[i].macdLine - barsWithMACD[i].signalLine, 5
                );
            }
        });
    });

    describe('ATR', () => {
        test('should calculate ATR values correctly', () => {
            const period = 14;
            const barsWithATR = indicators.atr(bars, period);
            
            // First value should have TR but not ATR
            expect(barsWithATR[0].tr).toBeDefined();
            expect(barsWithATR[0].atr).toBeUndefined();
            
            // Values after period should have ATR
            for (let i = period; i < bars.length; i++) {
                expect(barsWithATR[i].tr).toBeDefined();
                expect(barsWithATR[i].atr).toBeDefined();
                expect(typeof barsWithATR[i].atr).toBe('number');
            }
        });
    });

    describe('OBV', () => {
        test('should calculate OBV values correctly', () => {
            const barsWithOBV = indicators.obv(bars);
            
            // All values should be defined
            for (let i = 0; i < bars.length; i++) {
                expect(barsWithOBV[i].obv).toBeDefined();
                expect(typeof barsWithOBV[i].obv).toBe('number');
            }
            
            // First value should be equal to the volume
            expect(barsWithOBV[0].obv).toBe(bars[0].volume);
            
            // In an uptrend, OBV should generally increase
            expect(barsWithOBV[barsWithOBV.length - 1].obv).toBeGreaterThan(barsWithOBV[0].obv);
        });
    });

    describe('Slope', () => {
        test('should calculate slope values correctly', () => {
            const period = 10;
            const barsWithSlope = indicators.slope(bars, 'close', 'closeSlope', period);
            
            // First (period-1) values should be undefined
            for (let i = 0; i < period - 1; i++) {
                expect(barsWithSlope[i].closeSlope).toBeUndefined();
            }
            
            // Remaining values should be defined
            for (let i = period - 1; i < bars.length; i++) {
                expect(barsWithSlope[i].closeSlope).toBeDefined();
                expect(typeof barsWithSlope[i].closeSlope).toBe('number');
            }
            
            // In an uptrend, slope should be positive
            expect(barsWithSlope[barsWithSlope.length - 1].closeSlope).toBeGreaterThan(0);
        });

        test('should calculate positive and negative slopes correctly', () => {
            // Test positive price slope and negative volume slope
            const baseBar = createTestBar({ close: 100, volume: 10000 });
            const positivePriceBars = generateMockBars(baseBar, 20, '1Day', (bar, index) => ({
                ...bar,
                close: 100 + (0.5 * index),
                volume: Math.max(0, Math.round(10000 + (-500 * index)))
            }));

            const priceSlope = indicators.slope(positivePriceBars, 'close', 'priceSlope', 20);
            const volumeSlope = indicators.slope(positivePriceBars, 'volume', 'volumeSlope', 20);
            
            expect(priceSlope[19].priceSlope).toBeCloseTo(0.5, 1);
            expect(volumeSlope[19].volumeSlope).toBeCloseTo(-500, 1);

            // Test negative price slope and positive volume slope
            const negativePriceBars = generateMockBars(baseBar, 20, '1Day', (bar, index) => ({
                ...bar,
                close: 100 + (-0.5 * index),
                volume: Math.max(0, Math.round(10000 + (100 * index)))
            }));

            const negPriceSlope = indicators.slope(negativePriceBars, 'close', 'priceSlope', 20);
            const posVolumeSlope = indicators.slope(negativePriceBars, 'volume', 'volumeSlope', 20);
            
            expect(negPriceSlope[19].priceSlope).toBeCloseTo(-0.5, 1);
            expect(posVolumeSlope[19].volumeSlope).toBeCloseTo(100, 1);
        });
    });

    describe('Relative Change', () => {
        test('should calculate relative change correctly', () => {
            const barsWithChange = indicators.relativeChange(bars, 'close', 'closeChange');
            
            // First value should be 0
            expect(barsWithChange[0].closeChange).toBe(0);
            
            // Remaining values should be calculated correctly
            for (let i = 1; i < bars.length; i++) {
                const expectedChange = (bars[i].close - bars[i-1].close) / bars[i-1].close;
                expect(barsWithChange[i].closeChange).toBeCloseTo(expectedChange, 10);
            }
        });
    });

    describe('Crossover/Crossunder', () => {
        test('should detect crossover correctly', () => {
            // Create two sets of bars where a crossover occurs
            const barsA = [...bars];
            const barsB = [...bars];
            
            const lastIndex = barsA.length - 1;
            
            barsA[lastIndex - 1] = { ...barsA[lastIndex - 1], close: 140 };
            barsA[lastIndex] = { ...barsA[lastIndex], close: 150 };
            
            barsB[lastIndex - 1] = { ...barsB[lastIndex - 1], close: 145 };
            barsB[lastIndex] = { ...barsB[lastIndex], close: 145 };
            
            // Test crossover (barsA crosses over barsB)
            expect(indicators.crossover(barsA, barsB, 'close')).toBe(true);
            
            // Modify to test no crossover
            barsA[lastIndex] = { ...barsA[lastIndex], close: 140 };
            expect(indicators.crossover(barsA, barsB, 'close')).toBe(false);
        });
        
        test('should detect crossunder correctly', () => {
            // Create two sets of bars where a crossunder occurs
            const barsA = [...bars];
            const barsB = [...bars];
            
            const lastIndex = barsA.length - 1;
            
            barsA[lastIndex - 1] = { ...barsA[lastIndex - 1], close: 150 };
            barsA[lastIndex] = { ...barsA[lastIndex], close: 140 };
            
            barsB[lastIndex - 1] = { ...barsB[lastIndex - 1], close: 145 };
            barsB[lastIndex] = { ...barsB[lastIndex], close: 145 };
            
            // Test crossunder (barsA crosses under barsB)
            expect(indicators.crossunder(barsA, barsB, 'close')).toBe(true);
            
            // Modify to test no crossunder
            barsA[lastIndex] = { ...barsA[lastIndex], close: 150 };
            expect(indicators.crossunder(barsA, barsB, 'close')).toBe(false);
        });
    });

    describe('Z-Score', () => {
        test('should calculate z-score correctly', () => {
            // Create bars with known distribution
            const testBars = generateMockBars(
                createTestBar({ close: 100 }), 
                10, 
                '1Day', 
                (bar, index) => ({
                    ...bar,
                    close: 100 + (index - 5) * 10 // Values: 50, 60, 70, 80, 90, 100, 110, 120, 130, 140
                })
            );
            
            // Last value is 140, mean is 95, std dev is ~27.39
            // Z-score should be approximately (140 - 95) / 27.39 ≈ 1.64
            const zScore = indicators.zscore(testBars, 'close');
            expect(zScore).toBeCloseTo(1.64, 0); // Using precision of 0 (just check the integer part)
        });
    });
});