import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { AccountSection } from '@/components/AccountSection';
import { AlertGuide } from '@/components/AlertGuide';
import { EmailOptInToggle } from '@/components/EmailOptInToggle';
import { EmptyState } from '@/components/EmptyState';
import { NotificationList } from '@/components/NotificationList';
import { PageCover } from '@/components/PageCover';
import { WatchCard } from '@/components/WatchCard';
import { getMypage } from '@/lib/data/mypage';
import { copy } from '@/lib/copy';
import { WATCH_LIMIT } from '@/lib/mypage';
import { createSessionClient } from '@/lib/supabase/session';

// FS 9-10·9-12: 쿠키를 읽는 화면이라 캐시하지 않는다 (공개 화면과 분리)
export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: copy.mypage.pageTitle,
};

// FS 9-12 `/mypage` (서버). 로그인 확인은 쿠키만 믿지 않고 getUser로 서버에서 검증한다 (FS 9-10).
// 로그인 안 했으면 `/`로 보내고 로그인 창을 연다 (FS 12장 동작 기본안 7번).
export default async function MypagePage() {
  const supabase = await createSessionClient();
  // 로그인 기능이 꺼져 있으면 로그인할 수 없으니 같은 길로 보낸다
  if (supabase === null) redirect('/?login=required');
  const { data, error } = await supabase.auth.getUser();
  if (error || data.user === null) redirect('/?login=required');

  const mypage = await getMypage(supabase);

  return (
    <>
      <PageCover title={copy.mypage.title} />
      <div className="mx-auto max-w-content px-4 pt-6 sm:px-6 sm:pt-8">
        {/* DESIGN 5-5: 모바일도 왼쪽 단(추적 → 알림) 다음에 오른쪽 단(계정 → 메일)이 온다. */}
        <div className="grid gap-8 lg:grid-cols-3 lg:gap-6">
          <div className="min-w-0 space-y-8 lg:col-span-2">
            <section aria-labelledby="watch-heading">
              <h2 id="watch-heading" className="text-section font-extrabold text-ink">
                {copy.mypage.watchTitle(mypage.watches.length, WATCH_LIMIT)}
              </h2>
              {mypage.watches.length === 0 ? (
                <EmptyState message={copy.mypage.noWatch} className="mt-4" />
              ) : (
                <ul className="mt-4 grid gap-3 sm:grid-cols-2 sm:gap-4">
                  {mypage.watches.map((watch) => (
                    <li key={watch.srtnCd} className="min-w-0">
                      <WatchCard watch={watch} />
                    </li>
                  ))}
                </ul>
              )}
            </section>

            <section aria-labelledby="notification-heading">
              <h2 id="notification-heading" className="text-section font-extrabold text-ink">
                {copy.mypage.notificationsTitle}
              </h2>
              <div className="mt-4">
                <NotificationList initial={mypage.notifications} />
              </div>
            </section>
          </div>

          <div className="min-w-0 space-y-8">
            <section aria-labelledby="account-heading">
              <h2 id="account-heading" className="text-section font-extrabold text-ink">
                {copy.mypage.accountTitle}
              </h2>
              <div className="mt-4 rounded-md bg-surface p-4 sm:p-5">
                <AccountSection email={data.user.email ?? null} />
              </div>
            </section>

            <section aria-labelledby="settings-heading">
              <h2 id="settings-heading" className="text-section font-extrabold text-ink">
                {copy.mypage.settingsTitle}
              </h2>
              <div className="mt-4 rounded-md bg-surface p-4 sm:p-5">
                <AlertGuide />
                <div className="mt-4 border-t border-line pt-4">
                  <EmailOptInToggle initialValue={mypage.emailOptIn} />
                </div>
              </div>
            </section>
          </div>
        </div>
      </div>
    </>
  );
}
