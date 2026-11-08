import { EmailWithSenderReceiverNames } from '@/domain/application/read-models/email-with-sender-receiver-names'

export class FetchEmailDetailsPresenterForSender {
  static toHTTP(email: EmailWithSenderReceiverNames) {
    return {
      title: email.title,
      content: email.content,
      enviado_para: email.receiverEmail,
    }
  }
}
