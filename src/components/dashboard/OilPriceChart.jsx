import { useRef, useEffect, useState } from 'react';
import {
  createChart,
  CandlestickSeries,
  LineSeries,
  ColorType,
  LineStyle,
  CrosshairMode,
} from 'lightweight-charts';
import { useGame } from '../../context/GameContext';

const COLORS = {
  green: '#22C55E',
  red: '#EF4444',
  bg: '#020817',
  gridLine: 'rgba(245,158,11,0.03)',
  text: '#475569',
  crosshairLine: 'rgba(136,145,165,0.3)',
  crosshairLabel: '#0B1120',
  line: '#F59E0B',
};

const BASE_EPOCH = 1700000000;

export default function OilPriceChart() {
  const { state } = useGame();
  const containerRef = useRef(null);
  const chartRef = useRef(null);
  const seriesRef = useRef(null);
  const prevCountRef = useRef(0);
  const [chartType, setChartType] = useState('line');

  // Create chart on mount
  useEffect(() => {
    if (!containerRef.current) return;

    const chart = createChart(containerRef.current, {
      layout: {
        background: { type: ColorType.Solid, color: COLORS.bg },
        textColor: COLORS.text,
        fontFamily: 'JetBrains Mono, monospace',
        fontSize: 9,
      },
      grid: {
        vertLines: { color: COLORS.gridLine, style: LineStyle.Dotted },
        horzLines: { color: COLORS.gridLine, style: LineStyle.Dotted },
      },
      crosshair: {
        mode: CrosshairMode.Normal,
        vertLine: { color: COLORS.crosshairLine, width: 1, style: LineStyle.Dashed, labelBackgroundColor: COLORS.crosshairLabel },
        horzLine: { color: COLORS.crosshairLine, width: 1, style: LineStyle.Dashed, labelBackgroundColor: COLORS.crosshairLabel },
      },
      rightPriceScale: {
        borderColor: 'rgba(255,255,255,0.04)',
        scaleMargins: { top: 0.1, bottom: 0.1 },
      },
      timeScale: {
        borderColor: 'rgba(255,255,255,0.04)',
        timeVisible: false,
        rightOffset: 3,
        barSpacing: 6,
        minBarSpacing: 2,
      },
      handleScroll: { vertTouchDrag: false },
      handleScale: true,
    });

    chartRef.current = chart;

    const observer = new ResizeObserver((entries) => {
      if (entries[0]) {
        const { width, height } = entries[0].contentRect;
        chart.applyOptions({ width, height });
      }
    });
    observer.observe(containerRef.current);

    return () => {
      observer.disconnect();
      chart.remove();
      chartRef.current = null;
      seriesRef.current = null;
    };
  }, []);

  // Create/recreate series when chart type changes
  useEffect(() => {
    const chart = chartRef.current;
    if (!chart) return;

    if (seriesRef.current) {
      try { chart.removeSeries(seriesRef.current); } catch {}
      seriesRef.current = null;
    }

    const priceFormat = {
      type: 'custom',
      formatter: (price) => `$${price.toFixed(2)}`,
      minMove: 0.01,
    };

    let series;
    if (chartType === 'candles') {
      series = chart.addSeries(CandlestickSeries, {
        upColor: COLORS.green,
        downColor: COLORS.red,
        borderUpColor: COLORS.green,
        borderDownColor: COLORS.red,
        wickUpColor: COLORS.green,
        wickDownColor: COLORS.red,
        priceFormat,
      });
    } else {
      series = chart.addSeries(LineSeries, {
        color: COLORS.line,
        lineWidth: 2,
        crosshairMarkerVisible: true,
        crosshairMarkerRadius: 3,
        lastValueVisible: true,
        priceLineVisible: true,
        priceFormat,
      });
    }

    seriesRef.current = series;
    prevCountRef.current = 0;
  }, [chartType]);

  // Update data each tick
  useEffect(() => {
    const series = seriesRef.current;
    if (!series) return;

    const history = state.priceHistory;
    if (history.length === 0) return;

    const data = history.map(c => ({
      time: BASE_EPOCH + c.time * 86400,
      open: c.open,
      high: c.high,
      low: c.low,
      close: c.close,
    }));

    // Deduplicate
    const seen = new Map();
    for (const d of data) seen.set(d.time, d);
    const clean = [...seen.values()].sort((a, b) => a.time - b.time);

    try {
      if (chartType === 'line') {
        series.setData(clean.map(d => ({ time: d.time, value: d.close })));
      } else {
        series.setData(clean);
      }
    } catch {}

    // Auto-scroll on new data
    if (history.length !== prevCountRef.current) {
      if (prevCountRef.current === 0) {
        chartRef.current?.timeScale().fitContent();
      } else {
        chartRef.current?.timeScale().scrollToRealTime();
      }
      prevCountRef.current = history.length;
    }
  }, [state.priceHistory.length, state.oilPrice, chartType]);

  return (
    <div className="h-full flex flex-col bg-[#020817]">
      {/* Header */}
      <div className="flex items-center justify-between px-2.5 py-1 border-b border-navy-700/50 text-[9px] font-mono shrink-0">
        <div className="flex items-center gap-2">
          <span className="text-amber-500 font-bold">WTI CRUDE</span>
          <span className="text-navy-400">$/bbl</span>
        </div>
        <div className="flex items-center gap-1">
          <button
            onClick={() => setChartType('line')}
            className={`px-1.5 py-0.5 cursor-pointer transition-colors ${
              chartType === 'line' ? 'text-amber-500 bg-amber-500/10' : 'text-navy-500 hover:text-navy-300'
            }`}
          >
            Line
          </button>
          <button
            onClick={() => setChartType('candles')}
            className={`px-1.5 py-0.5 cursor-pointer transition-colors ${
              chartType === 'candles' ? 'text-amber-500 bg-amber-500/10' : 'text-navy-500 hover:text-navy-300'
            }`}
          >
            OHLC
          </button>
        </div>
      </div>
      {/* Chart */}
      <div ref={containerRef} className="flex-1 min-h-0" />
    </div>
  );
}
