import { Body, Controller, Get, Param, Post, Put, Query } from '@nestjs/common';
import { ReviewService } from './review.service';
import { User } from 'src/shared/decorators/user.decorator';
import {
  CreateReviewBodyDTO,
  CreateReviewResDTO,
  GetReviewDetailParamsDTO,
  GetReviewsDTO,
  GetReviewsParamsDTO,
  UpdateReviewBodyDTO,
  UpdateReviewResDTO,
} from 'src/routes/review/review.dto';
import { PaginationQueryDTO } from 'src/shared/dtos/request.dto';
import { Public } from 'src/shared/decorators/auth.decorator';
import { ZodResponse } from 'nestjs-zod';

@Controller('reviews')
export class ReviewController {
  constructor(private readonly reviewService: ReviewService) {}

  @Public()
  @Get('/products/:productId')
  @ZodResponse({ type: GetReviewsDTO })
  getReviews(@Param() params: GetReviewsParamsDTO, @Query() pagination: PaginationQueryDTO) {
    return this.reviewService.list(params.productId, pagination);
  }

  @Post()
  @ZodResponse({ type: CreateReviewResDTO, status: 201 })
  updateReview(@Body() body: CreateReviewBodyDTO, @User('userId') userId: number) {
    return this.reviewService.create(userId, body);
  }

  @Put(':reviewId')
  @ZodResponse({ type: UpdateReviewResDTO })
  changePassword(
    @Body() body: UpdateReviewBodyDTO,
    @User('userId') userId: number,
    @Param() params: GetReviewDetailParamsDTO,
  ) {
    return this.reviewService.update({
      userId,
      body,
      reviewId: params.reviewId,
    });
  }
}
