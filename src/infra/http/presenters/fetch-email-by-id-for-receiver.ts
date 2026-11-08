import { EmailWithSenderReceiverNames } from '@/domain/application/read-models/email-with-sender-receiver-names'

export class FetchEmailDetailsPresenterForReceiver {
  static toHTTP(email: EmailWithSenderReceiverNames) {
    return {
      title: email.title,
      content: email.content,
      enviado_por: email.senderEmail,
    }
  }
}
