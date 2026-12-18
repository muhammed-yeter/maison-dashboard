import {Component, inject, OnDestroy, OnInit} from '@angular/core';
import {Subscription} from 'rxjs';
import {LoadingService} from '../../../core/services/loading.service';

@Component({
  selector: 'app-loading-bar',
  imports: [],
  templateUrl: './loading-bar.component.html',
  styleUrl: './loading-bar.component.css',
})
export class LoadingBarComponent implements OnInit, OnDestroy {
  private loadingService = inject(LoadingService);
  progress = 0;
  isVisible = false;
  isFading = false;
  private subscription: Subscription | null = null;
  private interval: ReturnType<typeof setInterval> | undefined;
  private timeout: ReturnType<typeof setTimeout> | undefined;
  private startDelay: ReturnType<typeof setTimeout> | undefined;
  private readonly TIMEOUT_DURATION = 5000;
  private readonly MAX_PROGRESS = 98;

  ngOnInit() {
    this.subscription = this.loadingService.loading$.subscribe(isLoading => {
      if (isLoading) {
        this.startDelay = setTimeout(() => this.startProgress(), 150);
      } else {
        clearTimeout(this.startDelay);
        if (this.isVisible) {
          this.completeProgress();
        }
      }
    });
  }

  startProgress() {
    clearInterval(this.interval);
    clearTimeout(this.timeout);
    this.isVisible = true;
    this.isFading = false;
    this.progress = 0;
    let elapsedTime = 0;

    this.interval = setInterval(() => {
      elapsedTime += 50;
      if (this.progress < this.MAX_PROGRESS) {
        if (elapsedTime < 1000) {
          this.progress += 5 + Math.random() * 5;
        } else {
          const remaining = this.MAX_PROGRESS - this.progress;
          this.progress += remaining / (20 + elapsedTime / 100);
        }
        this.progress = Math.min(this.progress, this.MAX_PROGRESS);
      }
    }, 50);

    this.timeout = setTimeout(() => this.completeProgress(), this.TIMEOUT_DURATION);
  }

  completeProgress() {
    clearInterval(this.interval);
    clearTimeout(this.timeout);
    this.progress = 100;
    setTimeout(() => {
      this.isFading = true;
      setTimeout(() => {
        this.isVisible = false;
        this.isFading = false;
        this.progress = 0;
      }, 500);
    }, 200);
  }

  ngOnDestroy() {
    this.subscription?.unsubscribe();
    clearInterval(this.interval);
    clearTimeout(this.timeout);
    clearTimeout(this.startDelay);
  }
}
