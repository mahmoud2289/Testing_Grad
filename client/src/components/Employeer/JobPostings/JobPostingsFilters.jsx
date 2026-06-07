import { useState } from "react";
import styles from "./JobPostingsFilters.module.css";
import { FiSearch, FiFilter, FiChevronDown, FiX, FiGrid, FiList, FiPlus } from "react-icons/fi";
import { Link } from "react-router-dom";

export default function JobPostingsFilters({ filters, setFilters, departments, viewMode, setViewMode, totalCount }) {
    const [showFilters, setShowFilters] = useState(false);

    const statusOptions = [
        { value: "all", label: "All Status" },
        { value: "active", label: "Active" },
        { value: "completed", label: "Completed" },
        { value: "cancelled", label: "Cancelled" }
    ];

    const typeOptions = [
        { value: "all", label: "All Types" },
        { value: "full-time", label: "Full-time" },
        { value: "part-time", label: "Part-time" },
        { value: "contract", label: "Contract" },
        { value: "remote", label: "Remote" }
    ];

    const sortOptions = [
        { value: "date", label: "Posted Date" },
        { value: "applicants", label: "Most Applicants" },
        { value: "title", label: "Title" }
    ];

    const clearFilters = () => {
        setFilters({
            search: "",
            status: "all",
            type: "all",
            department: "all",
            sortBy: "date"
        });
    };

    const hasActiveFilters = filters.search || filters.status !== "all" || filters.type !== "all" || filters.department !== "all";

    return (
        <div className={styles.filtersContainer}>
            {/* Top Bar */}
            <div className={styles.topBar}>
                {/* Search */}
                <div className={styles.searchWrapper}>
                    <FiSearch className={styles.searchIcon} />
                    <input
                        type="text"
                        placeholder="Search job postings..."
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
                    <span className={styles.countLabel}>jobs</span>
                </div>

                {/* Post New Job Button */}
                <Link to="/postJob" className={styles.postJobBtn}>
                    <FiPlus />
                    <span>Post New Job</span>
                </Link>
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

                    {/* Type Filter */}
                    <div className={styles.filterGroup}>
                        <label className={styles.filterLabel}>Job Type</label>
                        <div className={styles.selectWrapper}>
                            <select
                                value={filters.type}
                                onChange={(e) => setFilters({ ...filters, type: e.target.value })}
                                className={styles.select}
                            >
                                {typeOptions.map((opt) => (
                                    <option key={opt.value} value={opt.value}>
                                        {opt.label}
                                    </option>
                                ))}
                            </select>
                            <FiChevronDown className={styles.selectIcon} />
                        </div>
                    </div>

                    {/* Department Filter */}
                    <div className={styles.filterGroup}>
                        <label className={styles.filterLabel}>Department</label>
                        <div className={styles.selectWrapper}>
                            <select
                                value={filters.department}
                                onChange={(e) => setFilters({ ...filters, department: e.target.value })}
                                className={styles.select}
                            >
                                <option value="all">All Departments</option>
                                {departments.map((dept) => (
                                    <option key={dept} value={dept}>
                                        {dept}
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
