import { EmailWithSenderReceiverNames } from '@/domain/application/read-models/email-with-sender-receiver-names'

export class EmailDetailsPresenterForSender {
  static toHTTP(email: EmailWithSenderReceiverNames) {
    return {
      title: email.title,
      enviado_para: email.receiverName,
      jaVisto: email.isSeen,
      email_id: email.emailId.toString(),
    }
  }
}
