import { useState } from "react";
import styles from "./ApplicantsFilters.module.css";
import { FiSearch, FiFilter, FiChevronDown, FiX, FiGrid, FiList } from "react-icons/fi";

export default function ApplicantsFilters({ filters, setFilters, positions, totalCount, viewMode, setViewMode }) {
    const [showFilters, setShowFilters] = useState(false);

    const statusOptions = [
        { value: "all", label: "All Status" },
        { value: "new", label: "New" },
        { value: "reviewing", label: "Reviewing" },
        { value: "shortlisted", label: "Shortlisted" },
        { value: "interviewed", label: "Interviewed" },
        { value: "rejected", label: "Rejected" }
    ];

    const sortOptions = [
        { value: "date", label: "Applied Date" },
        { value: "score", label: "Match Score" },
        { value: "name", label: "Name" }
    ];

    const clearFilters = () => {
        setFilters({
            search: "",
            status: "all",
            position: "all",
            sortBy: "date"
        });
    };

    const hasActiveFilters = filters.search || filters.status !== "all" || filters.position !== "all";

    return (
        <div className={styles.filtersContainer}>
            {/* Top Bar */}
            <div className={styles.topBar}>
                {/* Search */}
                <div className={styles.searchWrapper}>
                    <FiSearch className={styles.searchIcon} />
                    <input
                        type="text"
                        placeholder="Search by name, email, or skills..."
                        value={filters.search}
                        onChange={(e) => setFilters({ ...filters, search: e.target.value })}
                        className={styles.searchInput}
                    />
                    {filters.search && (
                        <button
                            className={styles.clearSearch}
                            onClick={() => setFilters({ ...filters, search: "" })}
                        >
                            <FiX />
                        </button>
                    )}
                </div>

                {/* Filter Toggle */}
                <button
                    className={`${styles.filterToggle} ${showFilters ? styles.active : ""}`}
                    onClick={() => setShowFilters(!showFilters)}
                >
                    <FiFilter />
                    <span>Filters</span>
                    {hasActiveFilters && <span className={styles.filterBadge} />}
                </button>

                {/* View Mode Toggle */}
                <div className={styles.viewToggle}>
                    <button
                        className={`${styles.viewButton} ${viewMode === "list" ? styles.active : ""}`}
                        onClick={() => setViewMode("list")}
                    >
                        <FiList />
                    </button>
                    <button
                        className={`${styles.viewButton} ${viewMode === "grid" ? styles.active : ""}`}
                        onClick={() => setViewMode("grid")}
                    >
                        <FiGrid />
                    </button>
                </div>

                {/* Results Count */}
                <div className={styles.resultsCount}>
                    <span className={styles.countNumber}>{totalCount}</span>
                    <span className={styles.countLabel}>applicants</span>
                </div>
            </div>

            {/* Expanded Filters */}
            <div className={`${styles.expandedFilters} ${showFilters ? styles.show : ""}`}>
                <div className={styles.filterRow}>
                    {/* Status Filter */}
                    <div className={styles.filterGroup}>
                        <label className={styles.filterLabel}>Status</label>
                        <div className={styles.selectWrapper}>
                            <select
                                value={filters.status}
                                onChange={(e) => setFilters({ ...filters, status: e.target.value })}
                                className={styles.select}
                            >
                                {statusOptions.map((opt) => (
                                    <option key={opt.value} value={opt.value}>
                                        {opt.label}
                                    </option>
                                ))}
                            </select>
                            <FiChevronDown className={styles.selectIcon} />
                        </div>
                    </div>

                    {/* Position Filter */}
                    <div className={styles.filterGroup}>
                        <label className={styles.filterLabel}>Position</label>
                        <div className={styles.selectWrapper}>
                            <select
                                value={filters.position}
                                onChange={(e) => setFilters({ ...filters, position: e.target.value })}
                                className={styles.select}
                            >
                                <option value="all">All Positions</option>
                                {positions.map((pos) => (
                                    <option key={pos} value={pos}>
                                        {pos}
                                    </option>
                                ))}
                            </select>
                            <FiChevronDown className={styles.selectIcon} />
                        </div>
                    </div>

                    {/* Sort By */}
                    <div className={styles.filterGroup}>
                        <label className={styles.filterLabel}>Sort By</label>
                        <div className={styles.selectWrapper}>
                            <select
                                value={filters.sortBy}
                                onChange={(e) => setFilters({ ...filters, sortBy: e.target.value })}
                                className={styles.select}
                            >
                                {sortOptions.map((opt) => (
                                    <option key={opt.value} value={opt.value}>
                                        {opt.label}
                                    </option>
                                ))}
                            </select>
                            <FiChevronDown className={styles.selectIcon} />
                        </div>
                    </div>

                    {/* Clear Filters */}
                    {hasActiveFilters && (
                        <button className={styles.clearButton} onClick={clearFilters}>
                            <FiX />
                            Clear All
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
}