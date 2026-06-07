import './StatusTracking.css';

export default function StatusTracking({ 
    label, 
    progress, 
    isComplete,
    className = ''
}) {
    return (
        <div className={`status-tracking ${className}`}>
            <div className="status-header">
                <span className="status-label">{label}</span>
                <span className="status-percentage">{progress}%</span>
            </div>
            <div className="status-bar">
                <div 
                    className={`status-fill ${isComplete ? 'complete' : ''}`}
                    style={{ width: `${progress}%` }}
                ></div>
            </div>
        </div>
    );
}