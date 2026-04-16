"use client";

import { useEffect, useRef } from "react";

export function TradingViewAdvancedChart({
  symbol,
  height = 460,
}: {
  symbol: string;
  height?: number;
}) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!containerRef.current) return;
    containerRef.current.innerHTML = "";
    const script = document.createElement("script");
    script.src = "https://s3.tradingview.com/external-embedding/embed-widget-advanced-chart.js";
    script.async = true;
    script.type = "text/javascript";
    script.innerHTML = JSON.stringify({
      autosize: true,
      symbol,
      interval: "D",
      timezone: "Etc/UTC",
      theme: "dark",
      style: "1",
      locale: "en",
      enable_publishing: false,
      hide_top_toolbar: false,
      hide_legend: false,
      allow_symbol_change: false,
      backgroundColor: "rgba(14, 16, 19, 1)",
      gridColor: "rgba(31, 34, 40, 1)",
      withdateranges: true,
      hide_side_toolbar: true,
      details: false,
      support_host: "https://www.tradingview.com",
    });
    containerRef.current.appendChild(script);
  }, [symbol]);

  return (
    <div
      className="tradingview-widget-container overflow-hidden rounded-xl border border-hairline"
      style={{ height }}
      ref={containerRef}
    />
  );
}

export function TradingViewMiniChart({
  symbol,
  height = 220,
}: {
  symbol: string;
  height?: number;
}) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!containerRef.current) return;
    containerRef.current.innerHTML = "";
    const script = document.createElement("script");
    script.src = "https://s3.tradingview.com/external-embedding/embed-widget-mini-symbol-overview.js";
    script.async = true;
    script.type = "text/javascript";
    script.innerHTML = JSON.stringify({
      symbol,
      width: "100%",
      height,
      locale: "en",
      dateRange: "12M",
      colorTheme: "dark",
      isTransparent: true,
      autosize: false,
      largeChartUrl: "",
      trendLineColor: "rgba(201, 169, 110, 1)",
      underLineColor: "rgba(201, 169, 110, 0.15)",
      underLineBottomColor: "rgba(201, 169, 110, 0)",
    });
    containerRef.current.appendChild(script);
  }, [symbol, height]);

  return <div ref={containerRef} style={{ height }} />;
}
