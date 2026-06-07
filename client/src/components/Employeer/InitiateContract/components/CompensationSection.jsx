import { FiDollarSign, FiGift, FiTrendingUp } from 'react-icons/fi';
import { FormInput, FormSelect, FormCheckbox, FormTextarea } from './index';
import styles from '../InitiateContractMain.module.css';

const CURRENCY_OPTIONS = [
  { value: 'USD', label: 'USD ($)' },
  { value: 'EUR', label: 'EUR (€)' },
  { value: 'GBP', label: 'GBP (£)' },
  { value: 'INR', label: 'INR (₹)' },
  { value: 'CAD', label: 'CAD ($)' },
  { value: 'AUD', label: 'AUD ($)' }
];

const FREQUENCY_OPTIONS = [
  { value: 'yearly', label: 'Yearly' },
  { value: 'monthly', label: 'Monthly' },
  { value: 'hourly', label: 'Hourly' }
];

const DEFAULT_BENEFITS = [
  { id: 'healthInsurance', label: 'Health Insurance' },
  { id: 'dentalVision', label: 'Dental & Vision' },
  { id: 'paidTimeOff', label: 'Paid Time Off' },
  { id: 'sickLeave', label: 'Sick Leave' },
  { id: 'retirement401k', label: '401(k) / Retirement' },
  { id: 'lifeInsurance', label: 'Life Insurance' },
  { id: 'gymMembership', label: 'Gym Membership' },
  { id: 'transportAllowance', label: 'Transport Allowance' },
  { id: 'mealAllowance', label: 'Meal Allowance' },
  { id: 'workFromHome', label: 'Work From Home Allowance' },
  { id: 'professionalDev', label: 'Professional Development' },
  { id: 'stockOptions', label: 'Stock Options / Equity' }
];

export default function CompensationSection({
  baseSalary,
  currency,
  frequency,
  signOnBonus,
  equity,
  benefits = {},
  customBenefits,
  onBaseSalaryChange,
  onCurrencyChange,
  onFrequencyChange,
  onSignOnBonusChange,
  onEquityChange,
  onBenefitChange,
  onCustomBenefitsChange
}) {
  const getCurrencySymbol = (curr) => {
    const symbols = { USD: '$', EUR: '€', GBP: '£', INR: '₹', CAD: '$', AUD: '$' , EGP : "ج.م" };
    return symbols[curr] || '$';
  };

  return (
    <section className={styles.section}>
      <div className={styles.sectionHeader}>
        <div className={styles.sectionIcon}>
          <FiDollarSign />
        </div>
        <div>
          <h2 className={styles.sectionTitle}>Compensation & Benefits</h2>
          <p className={styles.sectionSubtitle}>Salary, bonuses, and employee benefits</p>
        </div>
      </div>

      <div className={styles.compensationGrid}>
        <div className={styles.salaryRow}>
          <FormSelect
            label="Currency"
            name="currency"
            value={currency}
            onChange={onCurrencyChange}
            options={CURRENCY_OPTIONS}
            className={styles.currencySelect}
          />
          <FormInput
            label="Base Salary/Rate"
            name="baseSalary"
            type="number"
            value={baseSalary}
            onChange={onBaseSalaryChange}
            placeholder="e.g. 85000"
            prefix={getCurrencySymbol(currency)}
            required
          />
          <FormSelect
            label="Frequency"
            name="frequency"
            value={frequency}
            onChange={onFrequencyChange}
            options={FREQUENCY_OPTIONS}
            className={styles.frequencySelect}
          />
        </div>

        <div className={styles.formRow}>
          <FormInput
            label="Sign-on Bonus"
            name="signOnBonus"
            type="number"
            value={signOnBonus}
            onChange={onSignOnBonusChange}
            placeholder="Optional"
            prefix={getCurrencySymbol(currency)}
            helpText="One-time bonus upon joining"
          />
          <FormInput
            label="Equity/Stock Options"
            name="equity"
            value={equity}
            onChange={onEquityChange}
            placeholder="e.g. 0.1% vesting over 4 years"
            helpText="Leave blank if not applicable"
          />
        </div>
      </div>

      <div className={styles.divider} />

      <div className={styles.benefitsSection}>
        <label className={styles.label}>
          <FiGift className={styles.labelIcon} />
          Benefits Package
        </label>
        <p className={styles.helpText}>Select all applicable benefits for this position</p>
        
        <div className={styles.benefitsGrid}>
          {DEFAULT_BENEFITS.map((benefit) => (
            <FormCheckbox
              key={benefit.id}
              label={benefit.label}
              name={benefit.id}
              checked={benefits[benefit.id] || false}
              onChange={() => onBenefitChange(benefit.id)}
            />
          ))}
        </div>

        <FormTextarea
          label="Additional Benefits"
          name="customBenefits"
          value={customBenefits}
          onChange={onCustomBenefitsChange}
          placeholder="Describe any additional benefits or perks not listed above..."
          rows={3}
          helpText="Include company-specific perks, allowances, or unique benefits"
        />
      </div>
    </section>
  );
}
