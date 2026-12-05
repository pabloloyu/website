import styles from "./Hero.module.css";

const ribbons = ["inlet", "bridge", "outlet"];

export default function HeroMotion() {
  return (
    <div className={styles.art} aria-hidden="true">
      <div className={styles.grid} />
      <div className={styles.streams}>
        <i />
        <i />
        <i />
        <i />
        <i />
      </div>
      <div className={styles.sculpture}>
        {ribbons.map((ribbon) => (
          <div className={styles.ribbon} data-ribbon={ribbon} key={ribbon}>
            <div className={styles.volume} />
            <div className={styles.face} />
            <div className={styles.scan} />
          </div>
        ))}
      </div>
    </div>
  );
}
