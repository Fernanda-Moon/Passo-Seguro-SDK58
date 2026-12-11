
import { BleManager } from '@sfourdrinier/react-native-ble-plx';
import { PermissionsAndroid, Platform } from 'react-native';

// Instância única responsável pela comunicação BLE.
export const bleManager = new BleManager();

/**
 * Solicita as permissões necessárias para procurar beacons.
 */
export async function pedirPermissoesBLE() {
  if (Platform.OS !== 'android') {
    return true;
  }

  try {
    const permissoes = [];

    // Android 12 ou superior.
    if (Number(Platform.Version) >= 31) {
      permissoes.push(
        PermissionsAndroid.PERMISSIONS.BLUETOOTH_SCAN,
        PermissionsAndroid.PERMISSIONS.BLUETOOTH_CONNECT
      );
    }

    // Permissão de localização para leitura BLE.
    permissoes.push(
      PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION
    );

    const resultados =
      await PermissionsAndroid.requestMultiple(permissoes);

    const todasConcedidas = permissoes.every(
      permissao =>
        resultados[permissao] === PermissionsAndroid.RESULTS.GRANTED
    );

    if (!todasConcedidas) {
      console.warn(
        'Permissões BLE não concedidas:',
        resultados
      );
      return false;
    }

    return true;
  } catch (erro) {
    console.error(
      'Erro ao solicitar permissões BLE:',
      erro
    );
    return false;
  }
}


/**
 * Converte Base64 em bytes sem depender de Buffer ou atob.
 */
function base64ParaBytes(base64) {
  const caracteres =
    'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';

  const bytes = [];
  let acumulador = 0;
  let bits = 0;

  for (const caractere of base64) {
    if (caractere === '=') break;

    const valor = caracteres.indexOf(caractere);

    if (valor === -1) continue;

    acumulador = (acumulador << 6) | valor;
    bits += 6;

    if (bits >= 8) {
      bits -= 8;
      bytes.push((acumulador >> bits) & 0xff);
    }
  }

  return bytes;
}

/**
 * Interpreta o pacote de anúncio iBeacon.
 *
 * Aceita:
 * 1. 4C 00 02 15 + UUID + Major + Minor + Tx Power
 * 2. 02 15 + UUID + Major + Minor + Tx Power
 */
function decodeIBeacon(base64) {
  try {
    const bytes = base64ParaBytes(base64);

    let inicioUUID;

    // Formato com Company ID Apple (0x004C).
    if (
      bytes.length >= 25 &&
      bytes[0] === 0x4c &&
      bytes[1] === 0x00 &&
      bytes[2] === 0x02 &&
      bytes[3] === 0x15
    ) {
      inicioUUID = 4;
    }

    // Formato em que o Company ID já foi removido.
    else if (
      bytes.length >= 23 &&
      bytes[0] === 0x02 &&
      bytes[1] === 0x15
    ) {
      inicioUUID = 2;
    } else {
      return null;
    }

    const uuidBytes = bytes.slice(inicioUUID, inicioUUID + 16);

    if (uuidBytes.length !== 16) {
      return null;
    }

    const hex = uuidBytes
      .map(byte => byte.toString(16).padStart(2, '0'))
      .join('');

    const uuid = [
      hex.slice(0, 8),
      hex.slice(8, 12),
      hex.slice(12, 16),
      hex.slice(16, 20),
      hex.slice(20, 32),
    ].join('-').toUpperCase();

    const majorPos = inicioUUID + 16;
    const minorPos = inicioUUID + 18;

    const major =
      (bytes[majorPos] << 8) | bytes[majorPos + 1];

    const minor =
      (bytes[minorPos] << 8) | bytes[minorPos + 1];

    return { uuid, major, minor };
  } catch (erro) {
    console.warn('Não foi possível interpretar o iBeacon:', erro);
    return null;
  }
}

/**
 * Inicia a procura por anúncios BLE.
 */
export function escanearBeacons({ onBeacon, onErro }) {
  try {
    bleManager.startDeviceScan(
      null,
      { allowDuplicates: true },
      (error, device) => {
        if (error) {
	console.error('Erro durante a leitura BLE:', {
            message: error.message,
            reason: error.reason,
            errorCode: error.errorCode,
            androidErrorCode: error.androidErrorCode,
          });
          if (onErro) {
            onErro(error);
          }

          return;
        }

        if (!device || !device.manufacturerData) {
          return;
        }

        const decoded = decodeIBeacon(device.manufacturerData);

        if (!decoded) {
          return;
        }

        if (onBeacon) {
          onBeacon({
            uuid: decoded.uuid,
            major: decoded.major,
            minor: decoded.minor,
            rssi: device.rssi,
            id: device.id,
          });
        }
      }
    );
  } catch (erro) {
    console.error('Não foi possível iniciar o scan BLE:', erro);

    if (onErro) {
      onErro(erro);
    }
  }

  // Função para interromper a leitura.
  return () => {
    try {
      bleManager.stopDeviceScan();
    } catch (erro) {
      console.warn('Erro ao encerrar leitura BLE:', erro);
    }
  };
}

/**
 * Estimativa de proximidade baseada na intensidade do sinal.
 */
export function rssiParaProximidade(rssi) {
  if (typeof rssi !== 'number') {
    return 'desconhecido';
  }

  if (rssi > -55) return 'imediato';
  if (rssi > -70) return 'proximo';
  if (rssi > -85) return 'distante';

  return 'longe';
}
