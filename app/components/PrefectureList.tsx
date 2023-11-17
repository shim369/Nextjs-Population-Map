import React from 'react';
import styles from '../page.module.css'
import { PrefectureListProps } from '../../types';

export const PrefectureList: React.FC<PrefectureListProps> = ({
  data,
  selectedPrefectures,
  onCheckboxChange,
}) => {
  return (
    <ul className={styles.leftBox} data-testid="PrefectureList">
      {data?.map((prefecture) => (
        <li key={prefecture.prefCode}>
          <label className={styles.cbLabel}>
            <input
              className={styles.cbInput}
              type="checkbox"
              checked={selectedPrefectures.includes(prefecture.prefCode)}
              onChange={() => onCheckboxChange(prefecture.prefCode)}
            />
            <span className={styles.cbSpanDum}></span>
            <span className={styles.cbSpanText}>{prefecture.prefName}</span>
          </label>
        </li>
      ))}
    </ul>
  );
};
