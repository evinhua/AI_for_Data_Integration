import { useEffect, useRef, useState } from 'react';
import * as d3 from 'd3';
import { Tower } from '../types';

interface Props {
  towers: Tower[];
  onTowerClick: (tower: Tower) => void;
}

export default function NetworkTopology({ towers, onTowerClick }: Props) {
  const svgRef = useRef<SVGSVGElement>(null);
  const [selectedTower, setSelectedTower] = useState<string | null>(null);

  useEffect(() => {
    if (!svgRef.current || !towers.length) return;

    const svg = d3.select(svgRef.current);
    svg.selectAll('*').remove();

    const width = 800;
    const height = 600;
    const margin = { top: 20, right: 20, bottom: 20, left: 20 };

    const g = svg.append('g')
      .attr('transform', `translate(${margin.left},${margin.top})`);

    // Create force simulation
    const simulation = d3.forceSimulation(towers as any)
      .force('charge', d3.forceManyBody().strength(-300))
      .force('center', d3.forceCenter(width / 2, height / 2))
      .force('collision', d3.forceCollide().radius(40));

    // Draw connections between nearby towers
    const links = g.append('g')
      .selectAll('line')
      .data(towers.flatMap((t, i) => 
        towers.slice(i + 1).map(t2 => ({ source: t, target: t2 }))
      ))
      .join('line')
      .attr('stroke', '#374151')
      .attr('stroke-width', 1)
      .attr('opacity', 0.2);

    // Draw tower nodes
    const nodes = g.append('g')
      .selectAll('g')
      .data(towers)
      .join('g')
      .attr('cursor', 'pointer')
      .on('click', (_, d) => {
        setSelectedTower(d.tower_id);
        onTowerClick(d);
      });

    nodes.append('circle')
      .attr('r', 20)
      .attr('fill', d => {
        if (d.failureRate > 0.5) return '#ef4444';
        if (d.failureRate > 0.3) return '#f59e0b';
        return '#10b981';
      })
      .attr('stroke', d => selectedTower === d.tower_id ? '#fff' : 'none')
      .attr('stroke-width', 3);

    nodes.append('text')
      .attr('text-anchor', 'middle')
      .attr('dy', 35)
      .attr('fill', '#fff')
      .attr('font-size', '12px')
      .text(d => d.tower_id);

    // Pulse animation for critical towers
    nodes.filter(d => d.failureRate > 0.5)
      .append('circle')
      .attr('r', 20)
      .attr('fill', 'none')
      .attr('stroke', '#ef4444')
      .attr('stroke-width', 2)
      .attr('opacity', 0)
      .transition()
      .duration(1500)
      .ease(d3.easeLinear)
      .attr('r', 35)
      .attr('opacity', 0.8)
      .transition()
      .attr('opacity', 0)
      .on('end', function repeat() {
        d3.select(this)
          .attr('r', 20)
          .attr('opacity', 0)
          .transition()
          .duration(1500)
          .attr('r', 35)
          .attr('opacity', 0.8)
          .transition()
          .attr('opacity', 0)
          .on('end', repeat);
      });

    simulation.on('tick', () => {
      links
        .attr('x1', (d: any) => d.source.x)
        .attr('y1', (d: any) => d.source.y)
        .attr('x2', (d: any) => d.target.x)
        .attr('y2', (d: any) => d.target.y);

      nodes.attr('transform', (d: any) => `translate(${d.x},${d.y})`);
    });

    return () => {
      simulation.stop();
    };
  }, [towers, selectedTower, onTowerClick]);

  return (
    <div className="bg-gray-900 rounded-lg p-4">
      <h2 className="text-xl font-bold text-white mb-4">Network Topology</h2>
      <svg ref={svgRef} width="800" height="600" className="bg-gray-800 rounded" />
      <div className="flex gap-4 mt-4 text-sm">
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 rounded-full bg-green-500" />
          <span className="text-gray-300">Healthy</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 rounded-full bg-yellow-500" />
          <span className="text-gray-300">Degraded</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 rounded-full bg-red-500" />
          <span className="text-gray-300">Critical</span>
        </div>
      </div>
    </div>
  );
}
