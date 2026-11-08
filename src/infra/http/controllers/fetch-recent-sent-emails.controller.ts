import { CurrentUser } from '@/infra/auth/current-user-decorator'
import type { TokenSchema } from '@/infra/auth/jwt.strategy'
import { Controller, Get, HttpCode } from '@nestjs/common'
import { FetchRecentSentEmailsUseCase } from '@/domain/application/use-cases/fetch-recent-sent-emails'
import { EmailDetailsPresenterForSender } from '../presenters/email-presenter-for-sender'

@Controller('/sent-emails')
export class FetchRecentSentEmailsController {
  constructor(private fetchRecentSentEmails: FetchRecentSentEmailsUseCase) {}

  @Get()
  @HttpCode(200)
  async handle(@CurrentUser() user: TokenSchema) {
    const userId = user.sub

    const result = await this.fetchRecentSentEmails.execute({
      senderId: userId,
    })

    if (!result.value) {
      return null
    }

    const emails = result.value.emails
    //const emailsPresenter = emails.map(this.emailDetailsPresenter.toHTTP)

    return emails.map((email) => EmailDetailsPresenterForSender.toHTTP(email))
  }
}
