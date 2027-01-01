import { Controller, Get, HttpException, HttpStatus, Query } from '@nestjs/common';
import { getBlogPosts, getBlogPostsPage } from '@portfolio/shared';

/**
 * GET /api/posts — public blog posts (cached dev.to articles from Postgres).
 * Query params: ?page=N (paginated, 10 per page), ?limit=N&skip=N (raw).
 */
@Controller('posts')
export class PostsController {
  @Get()
  async list(@Query('page') page?: string, @Query('limit') limit?: string, @Query('skip') skip?: string) {
    try {
      if (page) {
        return await getBlogPostsPage(Number(page) || 1);
      }
      const posts = await getBlogPosts({
        limit: limit ? Number(limit) : undefined,
        skip: skip ? Number(skip) : undefined,
      });
      return { posts };
    } catch (e) {
      console.error('Posts GET error:', e);
      throw new HttpException({ error: 'Failed to load posts.' }, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }
}
