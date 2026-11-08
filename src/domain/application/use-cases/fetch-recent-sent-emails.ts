import { Either, right } from '@/core/either'
import { EmailsRepository } from '../repositories/emails-repository'
import { EmailWithSenderReceiverNames } from '../read-models/email-with-sender-receiver-names'
import { Injectable } from '@nestjs/common'

interface FetchRecentSentEmailsUseCaseRequest {
  senderId: string
}

type FetchRecentSentEmailsUseCaseResponse = Either<
  null,
  {
    emails: EmailWithSenderReceiverNames[]
  }
>

@Injectable()
export class FetchRecentSentEmailsUseCase {
  constructor(private emailsRepository: EmailsRepository) {}

  async execute({
    senderId,
  }: FetchRecentSentEmailsUseCaseRequest): Promise<FetchRecentSentEmailsUseCaseResponse> {
    const emails = await this.emailsRepository.findManyBySenderId(senderId)

    return right({
      emails,
    })
  }
}
