import { render, screen, fireEvent } from '@testing-library/react';
import React from 'react';
import { expect, test, vi } from 'vitest';
import Explorer from './Explorer';
import { buildSampleData } from '../lib/sample';

// WebGL を使う3D地図はテストでは描かない
vi.mock('next/dynamic', () => ({ default: () => () => null }));
// jsdom には canvas が無いので、グラフは置き換える
vi.mock('react-chartjs-2', () => ({ Line: () => <div data-testid="line" /> }));

test('トップ画面に見出し・年・都道府県の選択・グラフが出る', () => {
  render(<Explorer data={buildSampleData()} source="sample" />);
  expect(screen.getByText(/地形になる/)).toBeDefined();
  expect(screen.getAllByText('1920').length).toBeGreaterThan(0);
  expect(screen.getByRole('button', { name: '東京' }).getAttribute('aria-pressed')).toBe('true');
  expect(screen.getByRole('tab', { name: '総人口' })).toBeDefined();
  expect(screen.getByTestId('line')).toBeDefined();
  expect(screen.getByText('サンプルデータを表示中')).toBeDefined();
});

test('都道府県を押すと選択が切り替わる', () => {
  render(<Explorer data={buildSampleData()} source="sample" />);
  const btn = screen.getAllByRole('button', { name: '北海道' })[0];
  expect(btn.getAttribute('aria-pressed')).toBe('false');
  fireEvent.click(btn);
  expect(btn.getAttribute('aria-pressed')).toBe('true');
});
