import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { NgIcon, provideIcons } from '@ng-icons/core';
import {
  lucideAlertCircle,
  lucideCalendar,
  lucideCheckCircle2,
  lucideEye,
  lucideEyeOff,
  lucideGraduationCap,
  lucideLoader2,
  lucideLock,
  lucideLogIn,
  lucideMail,
  lucideUsers,
} from '@ng-icons/lucide';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmCardImports } from '@spartan-ng/helm/card';
import { HlmInputImports } from '@spartan-ng/helm/input';
import { AuthService } from '../../../../core/services/auth.service';

type ChampLogin = 'identifiant' | 'motDePasse';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [ReactiveFormsModule, NgIcon, HlmButtonImports, HlmCardImports, HlmInputImports],
  providers: [
    provideIcons({
      lucideAlertCircle,
      lucideCalendar,
      lucideCheckCircle2,
      lucideEye,
      lucideEyeOff,
      lucideGraduationCap,
      lucideLoader2,
      lucideLock,
      lucideLogIn,
      lucideMail,
      lucideUsers,
    }),
  ],
  templateUrl: './login.component.html',
})
export class LoginComponent {
  private readonly _authService = inject(AuthService);
  private readonly _router = inject(Router);
  private readonly _route = inject(ActivatedRoute);
  private readonly _formBuilder = inject(FormBuilder);

  readonly loginState = this._authService.loginState;
  readonly afficherMotDePasse = signal(false);
  readonly anneeCourante = new Date().getFullYear();

  readonly form = this._formBuilder.nonNullable.group({
    identifiant: ['', [Validators.required]],
    motDePasse: ['', [Validators.required]],
  });

  basculerMotDePasse(): void {
    this.afficherMotDePasse.update((visible) => !visible);
  }

  champInvalide(champ: ChampLogin): boolean {
    const controle = this.form.controls[champ];
    return controle.invalid && controle.touched;
  }

  soumettre(): void {
    if (this.loginState.loading()) return;

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const { identifiant, motDePasse } = this.form.getRawValue();

    this._authService
      .connexion({ identifiant: identifiant.trim(), motDePasse })
      .subscribe({
        next: () => {
          const returnUrl = this._route.snapshot.queryParamMap.get('returnUrl');
          const destination =
            returnUrl && returnUrl.startsWith('/') && !returnUrl.startsWith('/login')
              ? returnUrl
              : '/';

          void this._router.navigateByUrl(destination);
        },
      });
  }
}
