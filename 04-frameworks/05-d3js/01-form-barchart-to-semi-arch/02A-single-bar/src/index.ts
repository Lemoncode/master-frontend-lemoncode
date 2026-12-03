import * as d3 from "d3";
import { resultsSpainNov26 } from "./data";

const svgDimensions = { width: 500, height: 500 };
const margin = { left: 5, right: 5, top: 10, bottom: 10 };
const chartDimensions = {
  width: svgDimensions.width - margin.left - margin.right,
  height: svgDimensions.height - margin.bottom - margin.top,
};

const partiesColorScale = d3
  .scaleOrdinal(resultsSpainNov26.map(party => party.color))
  .domain(resultsSpainNov26.map(party => party.party));

const barHeight = 200; // We could calculate this based on svg height

const svg = d3
  .select("body")
  .append("svg")
  .attr("width", svgDimensions.width)
  .attr("height", svgDimensions.height);

const totalNumberSeats = resultsSpainNov26.reduce(
  (sum, item) => sum + item.seats,
  0
);

const xScale = d3
  .scaleLinear()
  .domain([0, totalNumberSeats])
  .range([0, chartDimensions.width]);

const chartGroup = svg
  .append("g")
  .attr("transform", `translate(${margin.left}, ${margin.top})`)
  .attr("width", chartDimensions.width)
  .attr("height", chartDimensions.height);

let currentXPosition = 0;

chartGroup
  .selectAll("rect")
  .data(resultsSpainNov26)
  .enter()
  .append("rect")
  .attr("width", (d) => xScale(d.seats))
  .attr("height", barHeight)
  .attr("x", (d) => {
    const position = currentXPosition;
    currentXPosition += xScale(d.seats);
    return position;
  })
  .attr("y", () => chartDimensions.height - barHeight)
  .attr("fill", (d) => partiesColorScale(d.party));
