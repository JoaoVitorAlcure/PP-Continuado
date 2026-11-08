import { EmailWithSenderReceiverNames } from '@/domain/application/read-models/email-with-sender-receiver-names'

export class EmailDetailsPresenterForReceiver {
  static toHTTP(email: EmailWithSenderReceiverNames) {
    return {
      title: email.title,
      enviado_por: email.senderName,
      jaVisto: email.isSeen,
      email_id: email.emailId.toString(),
    }
  }
}
