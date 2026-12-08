import { AssetCertificate, Document, Notification, Asset, Op } from '../models/index.js';

/**
 * Checks for expiring AssetCertificates and Documents.
 * Creates Notification records for items expiring within their reminderDaysBefore window.
 *
 * @returns {Object} { certificates: number, documents: number } count of notifications created
 */
export async function checkExpiring() {
  let certCount = 0;
  let docCount = 0;

  try {
    // Check AssetCertificates
    const certificates = await AssetCertificate.findAll({
      where: {
        deletedAt: null,
        status: 'Active',
        expiryDate: { [Op.ne]: null },
      },
      include: [{ model: Asset, as: 'asset', attributes: ['id', 'name', 'assetCode'] }],
    });

    for (const cert of certificates) {
      const reminderDays = cert.reminderDaysBefore || 30;
      const expiryDate = new Date(cert.expiryDate);
      const reminderDate = new Date(expiryDate);
      reminderDate.setDate(reminderDate.getDate() - reminderDays);
      const now = new Date();

      if (now >= reminderDate && now <= expiryDate) {
        const daysUntilExpiry = Math.ceil((expiryDate - now) / (1000 * 60 * 60 * 24));

        // Check if we already sent a notification today for this certificate
        const todayStart = new Date();
        todayStart.setHours(0, 0, 0, 0);
        const existing = await Notification.findOne({
          where: {
            type: 'certificate_expiry',
            link: `/asset-certificates/${cert.id}`,
            createdAt: { [Op.gte]: todayStart },
          },
        });

        if (!existing) {
          const assetName = cert.asset?.name || `Asset #${cert.assetId}`;
          await Notification.create({
            type: 'certificate_expiry',
            title: `Certificate Expiring: ${cert.name}`,
            message: `Certificate "${cert.name}" for ${assetName} expires in ${daysUntilExpiry} days (${expiryDate.toISOString().split('T')[0]}).`,
            link: `/asset-certificates/${cert.id}`,
            companyId: cert.companyId,
            category: 'compliance',
            priority: daysUntilExpiry <= 7 ? 'high' : 'medium',
            actionUrl: `/asset-certificates/${cert.id}`,
            expiresAt: expiryDate,
          });
          certCount++;
        }
      }

      // Mark expired certificates
      if (now > expiryDate && cert.status === 'Active') {
        await cert.update({ status: 'Expired' });
      }
    }

    // Check Documents with expiryDate
    const documents = await Document.findAll({
      where: {
        deletedAt: null,
        status: 'Active',
        expiryDate: { [Op.ne]: null },
      },
    });

    for (const doc of documents) {
      const reminderDays = doc.reminderDaysBefore || 30;
      const expiryDate = new Date(doc.expiryDate);
      const reminderDate = new Date(expiryDate);
      reminderDate.setDate(reminderDate.getDate() - reminderDays);
      const now = new Date();

      if (now >= reminderDate && now <= expiryDate) {
        const daysUntilExpiry = Math.ceil((expiryDate - now) / (1000 * 60 * 60 * 24));

        const todayStart = new Date();
        todayStart.setHours(0, 0, 0, 0);
        const existing = await Notification.findOne({
          where: {
            type: 'document_expiry',
            link: `/documents/${doc.id}`,
            createdAt: { [Op.gte]: todayStart },
          },
        });

        if (!existing) {
          await Notification.create({
            type: 'document_expiry',
            title: `Document Expiring: ${doc.title}`,
            message: `Document "${doc.title}" expires in ${daysUntilExpiry} days (${expiryDate.toISOString().split('T')[0]}).`,
            link: `/documents/${doc.id}`,
            companyId: doc.companyId,
            category: 'compliance',
            priority: daysUntilExpiry <= 7 ? 'high' : 'medium',
            actionUrl: `/documents/${doc.id}`,
            expiresAt: expiryDate,
          });
          docCount++;
        }
      }

      // Mark expired documents
      if (now > expiryDate && doc.status === 'Active') {
        await doc.update({ status: 'Expired' });
      }
    }
  } catch (err) {
    console.error('Expiry checker error:', err);
  }

  return { certificates: certCount, documents: docCount };
}

export default { checkExpiring };
