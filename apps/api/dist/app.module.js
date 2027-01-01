'use strict';
var __decorate =
  (this && this.__decorate) ||
  function (decorators, target, key, desc) {
    var c = arguments.length,
      r = c < 3 ? target : desc === null ? (desc = Object.getOwnPropertyDescriptor(target, key)) : desc,
      d;
    if (typeof Reflect === 'object' && typeof Reflect.decorate === 'function')
      r = Reflect.decorate(decorators, target, key, desc);
    else
      for (var i = decorators.length - 1; i >= 0; i--)
        if ((d = decorators[i])) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return (c > 3 && r && Object.defineProperty(target, key, r), r);
  };
Object.defineProperty(exports, '__esModule', { value: true });
exports.AppModule = void 0;
const common_1 = require('@nestjs/common');
const db_service_1 = require('./db/db.service');
const boot_service_1 = require('./boot/boot.service');
const auth_controller_1 = require('./auth/auth.controller');
const auth_service_1 = require('./auth/auth.service');
const content_controller_1 = require('./content/content.controller');
const projects_controller_1 = require('./projects/projects.controller');
const messages_controller_1 = require('./messages/messages.controller');
const threads_controller_1 = require('./threads/threads.controller');
const purchases_controller_1 = require('./purchases/purchases.controller');
const purchases_service_1 = require('./purchases/purchases.service');
const download_controller_1 = require('./download/download.controller');
const posts_controller_1 = require('./posts/posts.controller');
const contact_controller_1 = require('./contact/contact.controller');
const profile_controller_1 = require('./profile/profile.controller');
const portal_controller_1 = require('./portal/portal.controller');
const config_controller_1 = require('./config/config.controller');
let AppModule = class AppModule {};
exports.AppModule = AppModule;
exports.AppModule = AppModule = __decorate(
  [
    (0, common_1.Module)({
      controllers: [
        auth_controller_1.AuthController,
        content_controller_1.ContentController,
        projects_controller_1.ProjectsController,
        messages_controller_1.MessagesController,
        threads_controller_1.ThreadsController,
        purchases_controller_1.PurchasesController,
        download_controller_1.DownloadController,
        posts_controller_1.PostsController,
        contact_controller_1.ContactController,
        profile_controller_1.ProfileController,
        portal_controller_1.PortalController,
        config_controller_1.ConfigController,
      ],
      providers: [
        db_service_1.DbService,
        boot_service_1.BootService,
        auth_service_1.AuthService,
        purchases_service_1.PurchasesService,
      ],
    }),
  ],
  AppModule,
);
//# sourceMappingURL=app.module.js.map
