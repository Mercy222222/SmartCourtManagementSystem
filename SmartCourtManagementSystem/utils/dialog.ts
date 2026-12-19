import { Alert, Platform } from 'react-native';

export const showNotice = (title: string, message: string, onOk?: () => void) => {
  if (Platform.OS === 'web') {
    const webAlert = (globalThis as { alert?: (msg: string) => void }).alert;
    webAlert?.(`${title}\n\n${message}`);
    onOk?.();
    return;
  }
  Alert.alert(title, message, onOk ? [{ text: 'OK', onPress: onOk }] : undefined);
};

export const showConfirm = (
  title: string,
  message: string,
  onConfirm: () => void,
  confirmText = 'Xác nhận',
  cancelText = 'Hủy',
  destructive = false
) => {
  if (Platform.OS === 'web') {
    const webConfirm = (globalThis as { confirm?: (msg: string) => boolean }).confirm;
    if (webConfirm ? webConfirm(`${title}\n\n${message}`) : true) {
      onConfirm();
    }
    return;
  }
  Alert.alert(title, message, [
    { text: cancelText, style: 'cancel' },
    {
      text: confirmText,
      style: destructive ? 'destructive' : 'default',
      onPress: onConfirm,
    },
  ]);
};
