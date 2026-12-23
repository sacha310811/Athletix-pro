import { LocalNotifications } from '@capacitor/local-notifications';
import { pickNotificationMessage, validateNotificationTemplateBank } from './templates.mjs';

// Expose native notifications and the shared sport-specific message bank.
window.ATHLETIX_LOCAL_NOTIFICATIONS = LocalNotifications;
window.ATHLETIX_NOTIFICATION_MESSAGES = { pick: pickNotificationMessage, validate: validateNotificationTemplateBank };
