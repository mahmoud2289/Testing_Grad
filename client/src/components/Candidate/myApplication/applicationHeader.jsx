import { FiSearch } from "react-icons/fi";
import styles from "./ApplicationHeader.module.css";
import { useState } from "react";

const FILTERS = [
	"All",
	"Exam Pending",
	"Interview",
	"Accepted",
	"Rejected"
];

export default function ApplicationHeader({ count = 0 }) {
    const [isClicked , setIsClicked] = useState({ 0: true }); // "All" selected by default
	return (
		<header className={styles.header}>
			<div>
				<h1 className={styles.title}>My Applications</h1>
				<p className={styles.subtitle}>
					You have <span className={styles.countHighlight}>{count}</span> active application{count !== 1 ? 's' : ''}.
				</p>
			</div>

			<div className={styles.controls}>
				<div className={styles.searchWrapper}>
					<FiSearch className={styles.searchIcon} aria-hidden="true" />
					<input
						type="search"
						className={styles.searchInput}
						placeholder="Search by job title or company..."
					/>
				</div>
				<div className={styles.filterGroup}>
					{FILTERS.map((label, index) => (
						<button
							key={label}
							className={ `${styles.filterButton} ${isClicked[index] ? styles.filterActive : ""}`}
							onClick={() => setIsClicked({...isClicked, [index]: !isClicked[index]})}
						>
							{label}
						</button>
					))}
				</div>
			</div>
		</header>
	);
}
