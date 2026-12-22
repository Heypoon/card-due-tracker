import type { ConfigContext, ExpoConfig } from 'expo/config';
import type { WithAndroidWidgetsParams } from 'react-native-android-widget';

const androidWidgetConfig: WithAndroidWidgetsParams = {
  widgets: [
    {
      name: 'CardDueSmall',
      label: '清卡夫（小尺寸 2×2）',
      description: '顯示尚未還款信用卡張數及最急需還款卡倒數（逾期紅字警示）',
      minWidth: '140dp',
      minHeight: '110dp',
      targetCellWidth: 2,
      targetCellHeight: 2,
      resizeMode: 'horizontal|vertical',
      updatePeriodMillis: 1800000,
    },
    {
      name: 'CardDueMedium',
      label: '清卡夫（中尺寸 4×2）',
      description: '列出所有尚未還款信用卡及剩餘到期日數（每月自動重設）',
      minWidth: '280dp',
      minHeight: '110dp',
      targetCellWidth: 4,
      targetCellHeight: 2,
      resizeMode: 'horizontal|vertical',
      updatePeriodMillis: 1800000,
    },
    {
      name: 'CardDueStrip',
      label: '清卡夫（橫條 4×1）',
      description: '滑動瀏覽全部信用卡真實卡面及還款狀態（未還及已還一目了然）',
      minWidth: '280dp',
      minHeight: '56dp',
      targetCellWidth: 4,
      targetCellHeight: 1,
      resizeMode: 'horizontal|vertical',
      updatePeriodMillis: 1800000,
    },
  ],
};

export default ({ config }: ConfigContext): ExpoConfig => ({
  ...config,
  name: config.name ?? '清卡夫',
  slug: config.slug ?? 'card-due-tracker',
  ...(process.env.EXPO_BASE_URL
    ? {
        experiments: {
          ...config.experiments,
          baseUrl: process.env.EXPO_BASE_URL,
        },
      }
    : {}),
  plugins: [
    ...(config.plugins ?? []),
    'expo-notifications',
    '@bacons/apple-targets',
    ['react-native-android-widget', androidWidgetConfig],
  ],
});
