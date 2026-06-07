import { useState } from "react";
import styles from "./FindJobsFilter.module.css";
import { FiSearch, FiMapPin, FiFilter, FiChevronDown, FiX } from "react-icons/fi";

const jobTypes = ["All", "Full Time", "Part Time", "Internship", "Contract", "Freelance"];
const workModes = ["All", "Remote", "Hybrid", "On-site"];
const experienceLevels = ["All", "Student", "Entry Level", "Mid Level", "Senior", "Lead"];

export default function FindJobsFilters({ filters, setFilters, totalCount }) {
    const [showAdvanced, setShowAdvanced] = useState(false);

    const clearFilters = () => {
        setFilters({
            search: "",
            location: "",
            type: "All",
            workMode: "All",
            level: "All"
        });
    };

    const hasActiveFilters = filters.search || filters.location || 
        filters.type !== "All" || filters.workMode !== "All" || filters.level !== "All";

    return (
        <div className={styles.filtersContainer}>
            {/* Main Search Bar */}
            <div className={styles.searchBar}>
                <div className={styles.searchInputWrapper}>
                    <FiSearch className={styles.searchIcon} />
                    <input
                        type="text"
                        placeholder="Job title, keywords, or company"
                        value={filters.search}
                        onChange={(e) => setFilters({ ...filters, search: e.target.value })}
                        className={styles.searchInput}
                    />
                    {filters.search && (
                        <button 
                            className={styles.clearInput}
                            onClick={() => setFilters({ ...filters, search: "" })}
                        >
                            <FiX />
                        </button>
                    )}
                </div>
                <div className={styles.locationInputWrapper}>
                    <FiMapPin className={styles.searchIcon} />
                    <input
                        type="text"
                        placeholder="City, country, or remote"
                        value={filters.location}
                        onChange={(e) => setFilters({ ...filters, location: e.target.value })}
                        className={styles.searchInput}
                    />
                    {filters.location && (
                        <button 
                            className={styles.clearInput}
                            onClick={() => setFilters({ ...filters, location: "" })}
                        >
                            <FiX />
                        </button>
                    )}
                </div>
                <button className={styles.searchButton}>
                    <FiSearch />
                    Search Jobs
                </button>
            </div>

            {/* Filter Bar */}
            <div className={styles.filterBar}>
                <button 
                    className={`${styles.filterToggle} ${showAdvanced ? styles.active : ""}`}
                    onClick={() => setShowAdvanced(!showAdvanced)}
                >
                    <FiFilter />
                    Filters
                    {hasActiveFilters && <span className={styles.filterBadge} />}
                </button>

                {/* Quick Filters */}
                <div className={styles.quickFilters}>
                    <div className={styles.selectWrapper}>
                        <select
                            value={filters.type}
                            onChange={(e) => setFilters({ ...filters, type: e.target.value })}
                            className={styles.quickSelect}
                        >
                            {jobTypes.map(type => (
                                <option key={type} value={type}>
                                    {type === "All" ? "Job Type" : type}
                                </option>
                            ))}
                        </select>
                        <FiChevronDown className={styles.selectIcon} />
                    </div>
                    <div className={styles.selectWrapper}>
                        <select
                            value={filters.workMode}
                            onChange={(e) => setFilters({ ...filters, workMode: e.target.value })}
                            className={styles.quickSelect}
                        >
                            {workModes.map(mode => (
                                <option key={mode} value={mode}>
                                    {mode === "All" ? "Work Mode" : mode}
                                </option>
                            ))}
                        </select>
                        <FiChevronDown className={styles.selectIcon} />
                    </div>
                    <div className={styles.selectWrapper}>
                        <select
                            value={filters.level}
                            onChange={(e) => setFilters({ ...filters, level: e.target.value })}
                            className={styles.quickSelect}
                        >
                            {experienceLevels.map(level => (
                                <option key={level} value={level}>
                                    {level === "All" ? "Experience" : level}
                                </option>
                            ))}
                        </select>
                        <FiChevronDown className={styles.selectIcon} />
                    </div>
                </div>

                {hasActiveFilters && (
                    <button className={styles.clearFilters} onClick={clearFilters}>
                        <FiX /> Clear All
                    </button>
                )}

                <div className={styles.resultsCount}>
                    <span className={styles.countNumber}>{totalCount}</span>
                    <span>jobs found</span>
                </div>
            </div>
        </div>
    );
}
