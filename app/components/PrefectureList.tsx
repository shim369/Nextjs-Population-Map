import React from 'react';
import styles from '../page.module.css'
import { PrefectureListProps } from '../../types';

const PrefectureList: React.FC<PrefectureListProps> = ({
  data,
  selectedPrefectures,
  onCheckboxChange,
}) => {
  return (
    <ul className={styles.leftBox}>
      {data?.map((prefecture) => (
        <li key={prefecture.prefCode}>
          <label>
            <input
              type="checkbox"
              checked={selectedPrefectures.includes(prefecture.prefCode)}
              onChange={() => onCheckboxChange(prefecture.prefCode)}
            />
            {prefecture.prefName}
          </label>
        </li>
      ))}
    </ul>
  );
};

export default PrefectureList;
