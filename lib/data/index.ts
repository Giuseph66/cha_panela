import { DataDriver } from './driver';
import { LocalStorageDriver } from './localStorage';
import { FirebaseDriver } from './firebase';

const driverType = process.env.NEXT_PUBLIC_DATA_DRIVER || 'local';

let driverInstance: DataDriver;

if (driverType === 'firebase') {
  driverInstance = new FirebaseDriver();
} else {
  driverInstance = new LocalStorageDriver();
}

export const driver = driverInstance;

