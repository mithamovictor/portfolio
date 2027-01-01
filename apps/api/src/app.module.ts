import { Module } from '@nestjs/common';
import { DbService } from './db/db.service';
import { BootService } from './boot/boot.service';
import { AuthController } from './auth/auth.controller';
import { AuthService } from './auth/auth.service';
import { ContentController } from './content/content.controller';
import { ProjectsController } from './projects/projects.controller';
import { MessagesController } from './messages/messages.controller';
import { ThreadsController } from './threads/threads.controller';
import { PurchasesController } from './purchases/purchases.controller';
import { PurchasesService } from './purchases/purchases.service';
import { DownloadController } from './download/download.controller';
import { PostsController } from './posts/posts.controller';
import { ContactController } from './contact/contact.controller';
import { ProfileController } from './profile/profile.controller';
import { PortalController } from './portal/portal.controller';
import { ConfigController } from './config/config.controller';

@Module({
  controllers: [
    AuthController,
    ContentController,
    ProjectsController,
    MessagesController,
    ThreadsController,
    PurchasesController,
    DownloadController,
    PostsController,
    ContactController,
    ProfileController,
    PortalController,
    ConfigController,
  ],
  providers: [DbService, BootService, AuthService, PurchasesService],
})
export class AppModule {}
