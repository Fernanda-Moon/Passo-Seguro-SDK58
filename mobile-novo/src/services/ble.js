export const bleManager = {
  stopDeviceScan() {},
};

export async function pedirPermissoesBLE() {
  console.log('BLE temporariamente desativado no Expo Go.');
}

export function escanearBeacons({ onBeacon, onErro }) {
  console.log('Leitura de beacons indisponível no Expo Go.');

  return () => {
    console.log('Leitura BLE encerrada.');
  };
}

export function rssiParaProximidade(rssi) {
  if (rssi > -55) return 'imediato';
  if (rssi > -70) return 'proximo';
  if (rssi > -85) return 'distante';
  return 'longe';
}
