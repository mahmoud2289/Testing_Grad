import Header from "../components/Layout/Header";
import Footer from "../components/Layout/Footer";
import ViewContractMain from "../components/Candidate/Contract/ViewContractMain";
import styles from "./ViewContract.module.css";

export default function ViewContract() {
    return (
        <div className={styles.page}>
            <Header />
            <main className={styles.main}>
                <ViewContractMain />
            </main>
            <Footer />
        </div>
    );
}
