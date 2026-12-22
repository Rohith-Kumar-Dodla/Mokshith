import React, { useId, useState } from 'react';
import { FiFilter, FiX } from 'react-icons/fi';

const FilterPanel = ({ filters, onFilterChange, onClear }) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const id = useId();

  const handleFilterChange = (key, value) => {
    if (onFilterChange) {
      onFilterChange(key, value);
    }
  };

  return (
    <div className="op-panel p-3 sm:p-4">
      <div className="flex items-center justify-between mb-3 sm:mb-4">
        <div className="flex items-center gap-2">
          <FiFilter className="w-4 h-4 text-gray-600 flex-shrink-0" />
          <h3 className="text-xs sm:text-sm font-semibold text-gray-900">Filters</h3>
        </div>
        <button
          type="button"
          onClick={() => setIsExpanded(!isExpanded)}
          className="sa-link"
          aria-expanded={isExpanded}
          aria-controls={isExpanded ? id : undefined}
        >
          {isExpanded ? 'Collapse' : 'Expand'}
        </button>
      </div>

      {isExpanded && (
        <div id={id} className="op-fields space-y-3 sm:space-y-4">
          {/* Status Filter */}
          <div>
            <label htmlFor={id + '-status'} className="block text-sm font-medium text-gray-700 mb-1.5">Status</label>
            <select
              id={id + '-status'}
              value={filters?.status || 'all'}
              onChange={(e) => handleFilterChange('status', e.target.value)}
              className="w-full px-3 sm:px-4 py-2.5 h-10 sm:h-12 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-xs sm:text-sm"
            >
              <option value="all">All Status</option>
              <option value="assigned">Assigned</option>
              <option value="accepted">Accepted</option>
              <option value="picked_up">Picked Up</option>
              <option value="out_for_delivery">Out For Delivery</option>
              <option value="delivered">Delivered</option>
              <option value="failed">Failed</option>
            </select>
          </div>

          {/* Priority Filter */}
          <div>
            <label htmlFor={id + '-priority'} className="block text-sm font-medium text-gray-700 mb-1.5">Priority</label>
            <select
              id={id + '-priority'}
              value={filters?.priority || 'all'}
              onChange={(e) => handleFilterChange('priority', e.target.value)}
              className="w-full px-3 sm:px-4 py-2.5 h-10 sm:h-12 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-xs sm:text-sm"
            >
              <option value="all">All Priority</option>
              <option value="high">High</option>
              <option value="medium">Medium</option>
              <option value="low">Low</option>
            </select>
          </div>

          {/* Date Filter */}
          <div>
            <label htmlFor={id + '-date'} className="block text-sm font-medium text-gray-700 mb-1.5">Date</label>
            <input
              id={id + '-date'}
              type="date"
              value={filters?.date || ''}
              onChange={(e) => handleFilterChange('date', e.target.value)}
              className="w-full px-3 sm:px-4 py-2.5 h-10 sm:h-12 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-xs sm:text-sm"
            />
          </div>

          {/* Clear Filters */}
          <button
            type="button"
            onClick={onClear}
            className="sa-action w-full"
          >
            <FiX className="w-3.5 h-3.5" />
            Clear All Filters
          </button>
        </div>
      )}
    </div>
  );
};

export default FilterPanel;
