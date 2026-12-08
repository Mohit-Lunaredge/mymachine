import { useMemo } from 'react';
import dayjs from 'dayjs';
import './GanttChart.css';

const GanttChart = ({ data = [] }) => {
  const ganttData = useMemo(() => {
    if (!data || data.length === 0) return { rows: [], dateRange: [] };

    // Find min and max dates
    const dates = data.flatMap(item => [
      dayjs(item.startDate),
      dayjs(item.endDate)
    ]);
    // Find minimum date
    let minDate = dates[0] || dayjs();
    dates.forEach(date => {
      if (date.isBefore(minDate)) {
        minDate = date;
      }
    });
    // Find maximum date
    let maxDate = dates[0] || dayjs();
    dates.forEach(date => {
      if (date.isAfter(maxDate)) {
        maxDate = date;
      }
    });

    // Generate date range (days)
    const dateRange = [];
    let currentDate = minDate.startOf('day');
    while (currentDate.isBefore(maxDate) || currentDate.isSame(maxDate, 'day')) {
      dateRange.push(currentDate.format('YYYY-MM-DD'));
      currentDate = currentDate.add(1, 'day');
    }

    // Prepare rows
    const rows = data.map(item => ({
      ...item,
      startOffset: dayjs(item.startDate).diff(minDate, 'day'),
      duration: dayjs(item.endDate).diff(dayjs(item.startDate), 'day') + 1
    }));

    return { rows, dateRange, minDate, maxDate };
  }, [data]);

  const getStatusColor = (status) => {
    const colorMap = {
      'Completed': 'url(#completedGradient)',
      'In Progress': 'url(#inProgressGradient)',
      'Scheduled': 'url(#scheduledGradient)',
      'Overdue': 'url(#overdueGradient)'
    };
    return colorMap[status] || '#d9d9d9';
  };

  const getStatusTextColor = (status) => {
    if (status === 'Scheduled') return '#333';
    return '#ffffff';
  };

  const getPriorityBorder = (priority) => {
    const borderMap = {
      'High': '2px solid #dc2626',
      'Medium': '2px solid #faad14',
      'Low': '2px solid #52c41a'
    };
    return borderMap[priority] || '1px solid #d9d9d9';
  };

  if (!ganttData.rows || ganttData.rows.length === 0) {
    return (
      <div className="gantt-empty">
        <p>No maintenance tasks available</p>
      </div>
    );
  }

  const dayWidth = 50; // Width of each day column in pixels
  const rowHeight = 60; // Height of each task row
  const headerHeight = 80;
  const sidebarWidth = 300;
  const totalWidth = ganttData.dateRange.length * dayWidth;
  const totalHeight = ganttData.rows.length * rowHeight + headerHeight;

  // Get today's date for highlighting
  const today = dayjs().format('YYYY-MM-DD');

  return (
    <div className="gantt-chart-wrapper">
      <div className="gantt-chart" style={{ width: '100%', overflowX: 'auto' }}>
        <svg
          width={sidebarWidth + totalWidth}
          height={totalHeight}
          className="gantt-svg"
        >
          {/* Gradients and Patterns */}
          <defs>
            {/* Status Gradients */}
            <linearGradient id="completedGradient" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#52c41a" stopOpacity="1" />
              <stop offset="100%" stopColor="#389e0d" stopOpacity="1" />
            </linearGradient>
            <linearGradient id="inProgressGradient" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#1890ff" stopOpacity="1" />
              <stop offset="100%" stopColor="#0050b3" stopOpacity="1" />
            </linearGradient>
            <linearGradient id="scheduledGradient" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#faad14" stopOpacity="1" />
              <stop offset="100%" stopColor="#d48806" stopOpacity="1" />
            </linearGradient>
            <linearGradient id="overdueGradient" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#dc2626" stopOpacity="1" />
              <stop offset="100%" stopColor="#991b1b" stopOpacity="1" />
            </linearGradient>
            
            {/* Grid Patterns */}
            <pattern id="grid" width={dayWidth} height={rowHeight} patternUnits="userSpaceOnUse">
              <line
                x1={dayWidth}
                y1="0"
                x2={dayWidth}
                y2={rowHeight}
                stroke="#e8e8e8"
                strokeWidth="1"
              />
            </pattern>
            <pattern id="horizontalGrid" width={dayWidth} height={rowHeight} patternUnits="userSpaceOnUse">
              <line
                x1="0"
                y1={rowHeight}
                x2={dayWidth}
                y2={rowHeight}
                stroke="#f5f5f5"
                strokeWidth="1"
              />
            </pattern>
            
            {/* Drop Shadow Filter */}
            <filter id="shadow" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur in="SourceAlpha" stdDeviation="2"/>
              <feOffset dx="0" dy="2" result="offsetblur"/>
              <feComponentTransfer>
                <feFuncA type="linear" slope="0.3"/>
              </feComponentTransfer>
              <feMerge>
                <feMergeNode/>
                <feMergeNode in="SourceGraphic"/>
              </feMerge>
            </filter>
          </defs>

          {/* Background Grid */}
          <rect
            x={sidebarWidth}
            y={headerHeight}
            width={totalWidth}
            height={ganttData.rows.length * rowHeight}
            fill="url(#grid)"
          />
          <rect
            x={sidebarWidth}
            y={headerHeight}
            width={totalWidth}
            height={ganttData.rows.length * rowHeight}
            fill="url(#horizontalGrid)"
          />

          {/* Date Header Background */}
          <rect
            x={sidebarWidth}
            y="0"
            width={totalWidth}
            height={headerHeight}
            fill="transparent"
            stroke="#e1e4e8"
            strokeWidth="2"
          />
          
          {/* Header Top Border */}
          <line
            x1={sidebarWidth}
            y1="0"
            x2={sidebarWidth + totalWidth}
            y2="0"
            stroke="#dc2626"
            strokeWidth="3"
          />
          
          {/* Today Indicator Line */}
          {ganttData.dateRange.map((date, index) => {
            const isToday = date === today;
            const isWeekend = dayjs(date).day() === 0 || dayjs(date).day() === 6;
            const isFirstOfMonth = dayjs(date).date() === 1;
            
            return (
              <g key={date}>
                {/* Weekend Background - Removed */}
                
                {/* Month Separator */}
                {isFirstOfMonth && (
                  <line
                    x1={sidebarWidth + index * dayWidth}
                    y1="0"
                    x2={sidebarWidth + index * dayWidth}
                    y2={headerHeight}
                    stroke="#bfbfbf"
                    strokeWidth="2"
                  />
                )}
                
                {/* Regular Day Separator */}
                <line
                  x1={sidebarWidth + index * dayWidth}
                  y1="0"
                  x2={sidebarWidth + index * dayWidth}
                  y2={headerHeight}
                  stroke="#e1e4e8"
                  strokeWidth="1"
                  opacity={isFirstOfMonth ? "0" : "1"}
                />
                
                {/* Today Highlight - Removed background, keeping text color */}
                
                {/* Day Number */}
                <text
                  x={sidebarWidth + index * dayWidth + dayWidth / 2}
                  y={30}
                  textAnchor="middle"
                  fill={isToday ? "#dc2626" : "#262626"}
                  fontSize="13"
                  fontWeight={isToday ? "700" : "600"}
                >
                  {dayjs(date).format('DD')}
                </text>
                
                {/* Month Name */}
                <text
                  x={sidebarWidth + index * dayWidth + dayWidth / 2}
                  y={55}
                  textAnchor="middle"
                  fill="#8c8c8c"
                  fontSize="10"
                  fontWeight="500"
                  textTransform="uppercase"
                >
                  {dayjs(date).format('MMM')}
                </text>
                
                {/* Day of Week */}
                <text
                  x={sidebarWidth + index * dayWidth + dayWidth / 2}
                  y={70}
                  textAnchor="middle"
                  fill="#bfbfbf"
                  fontSize="9"
                  fontWeight="400"
                >
                  {dayjs(date).format('ddd')}
                </text>
              </g>
            );
          })}

          {/* Sidebar Header */}
          <rect
            x="0"
            y="0"
            width={sidebarWidth}
            height={headerHeight}
            fill="transparent"
            stroke="#e1e4e8"
            strokeWidth="2"
          />
          <line
            x1="0"
            y1="0"
            x2="0"
            y2={headerHeight}
            stroke="#dc2626"
            strokeWidth="3"
          />
          <text
            x={sidebarWidth / 2}
            y={35}
            textAnchor="middle"
            fill="#262626"
            fontSize="14"
            fontWeight="700"
            letterSpacing="0.5px"
          >
            TASK
          </text>
          <text
            x={sidebarWidth / 2}
            y={55}
            textAnchor="middle"
            fill="#8c8c8c"
            fontSize="11"
            fontWeight="500"
          >
            Name / Assignee
          </text>

          {/* Task Bars */}
          {ganttData.rows.map((row, rowIndex) => {
            const x = sidebarWidth + row.startOffset * dayWidth;
            const y = headerHeight + rowIndex * rowHeight;
            const width = row.duration * dayWidth;
            const statusColor = getStatusColor(row.status);
            const priorityBorder = getPriorityBorder(row.priority);
            const textColor = getStatusTextColor(row.status);
            const isTodayInRange = ganttData.dateRange.some((date, idx) => {
              const dateX = sidebarWidth + idx * dayWidth;
              return date === today && dateX >= x && dateX <= x + width;
            });

            return (
              <g key={row.id} className="gantt-task-row">
                {/* Sidebar Task Label Background */}
                <rect
                  x="0"
                  y={y}
                  width={sidebarWidth}
                  height={rowHeight}
                  fill={rowIndex % 2 === 0 ? "#ffffff" : "#fafafa"}
                  stroke="#e8e8e8"
                  strokeWidth="1"
                />
                
                {/* Task Name */}
                <text
                  x="15"
                  y={y + 22}
                  fill="#262626"
                  fontSize="13"
                  fontWeight="600"
                >
                  {row.taskName}
                </text>
                
                {/* Asset Code and Assignee */}
                <text
                  x="15"
                  y={y + 40}
                  fill="#8c8c8c"
                  fontSize="11"
                  fontWeight="400"
                >
                  {row.assetCode}
                </text>
                <text
                  x="15"
                  y={y + 54}
                  fill="#bfbfbf"
                  fontSize="10"
                  fontWeight="400"
                >
                  {row.assignee}
                </text>

                {/* Today Vertical Line */}
                {ganttData.dateRange.map((date, idx) => {
                  if (date === today) {
                    const todayX = sidebarWidth + idx * dayWidth;
                    if (todayX >= x && todayX <= x + width) {
                      return (
                        <line
                          key={`today-${date}`}
                          x1={todayX}
                          y1={y + 5}
                          x2={todayX}
                          y2={y + rowHeight - 5}
                          stroke="#dc2626"
                          strokeWidth="2"
                          strokeDasharray="4,4"
                          opacity="0.7"
                        />
                      );
                    }
                  }
                  return null;
                })}

                {/* Task Bar Background Shadow */}
                <rect
                  x={x + 2}
                  y={y + 12}
                  width={width}
                  height={rowHeight - 20}
                  fill="rgba(0, 0, 0, 0.1)"
                  rx="6"
                  opacity="0.3"
                />

                {/* Task Bar */}
                <rect
                  x={x}
                  y={y + 10}
                  width={width}
                  height={rowHeight - 20}
                  fill={statusColor}
                  stroke={priorityBorder}
                  strokeWidth="2.5"
                  rx="6"
                  filter="url(#shadow)"
                  className="gantt-task-bar"
                >
                  <title>{`${row.taskName}\n${row.assetCode} - ${row.assetName}\n${row.startDate} - ${row.endDate}\nAssignee: ${row.assignee}\nPriority: ${row.priority}\nStatus: ${row.status}\nProgress: ${row.progress}%`}</title>
                </rect>

                {/* Progress Indicator */}
                {row.progress > 0 && (
                  <rect
                    x={x}
                    y={y + 10}
                    width={(width * row.progress) / 100}
                    height={rowHeight - 20}
                    fill="rgba(255, 255, 255, 0.35)"
                    rx="6"
                    opacity="0.8"
                  />
                )}
                
                {/* Progress Percentage Text */}
                {row.progress > 0 && (
                  <text
                    x={x + width / 2}
                    y={y + rowHeight / 2 + 5}
                    textAnchor="middle"
                    fill={textColor}
                    fontSize="12"
                    fontWeight="700"
                    style={{ pointerEvents: 'none', textShadow: '0 1px 2px rgba(0,0,0,0.2)' }}
                  >
                    {row.progress}%
                  </text>
                )}

                {/* Task Label on Bar (if no progress or space available) */}
                {width > 100 && (
                  <text
                    x={x + width / 2}
                    y={row.progress > 0 ? y + rowHeight / 2 - 8 : y + rowHeight / 2 + 5}
                    textAnchor="middle"
                    fill={textColor}
                    fontSize="11"
                    fontWeight="600"
                    style={{ pointerEvents: 'none', textShadow: '0 1px 2px rgba(0,0,0,0.3)' }}
                  >
                    {row.taskName.length > 12 ? row.taskName.substring(0, 12) + '...' : row.taskName}
                  </text>
                )}
              </g>
            );
          })}
          
          {/* Today Indicator Line Across All Rows */}
          {ganttData.dateRange.map((date, idx) => {
            if (date === today) {
              const todayX = sidebarWidth + idx * dayWidth;
              return (
                <line
                  key={`today-line-${date}`}
                  x1={todayX}
                  y1={headerHeight}
                  x2={todayX}
                  y2={totalHeight}
                  stroke="#dc2626"
                  strokeWidth="2"
                  strokeDasharray="5,5"
                  opacity="0.5"
                />
              );
            }
            return null;
          })}

          {/* Sidebar Right Border */}
          <line
            x1={sidebarWidth}
            y1="0"
            x2={sidebarWidth}
            y2={totalHeight}
            stroke="#e1e4e8"
            strokeWidth="2"
          />
          
          {/* Bottom Border */}
          <line
            x1="0"
            y1={totalHeight}
            x2={sidebarWidth + totalWidth}
            y2={totalHeight}
            stroke="#e1e4e8"
            strokeWidth="2"
          />
        </svg>
      </div>
    </div>
  );
};

export default GanttChart;

