import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getOrdersForUser } from "@/db/queries";
import { getCurrentUser } from "@/lib/auth";
import { formatDate, formatPrice } from "@/lib/format";
import { SignOutButton } from "@/components/sign-out-button";
import { ArrowRightIcon, ArrowUpRightIcon, UserIcon } from "@/components/icons";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Your account — Meridian",
  description: "Order history and account details.",
};

export default async function AccountPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const orders = await getOrdersForUser(user.id);
  const totalSpent = orders.reduce((sum, order) => sum + order.totalCents, 0);
  const firstName = user.name.split(" ")[0];
  const initials = user.name
    .split(" ")
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <div className="mx-auto max-w-[1440px] px-5 py-10 sm:px-8 lg:px-10 lg:py-14">
      <nav className="flex items-center gap-2 text-[11px] uppercase tracking-[0.14em] text-muted">
        <Link href="/" className="transition hover:text-ink">
          Home
        </Link>
        <span>/</span>
        <span className="text-ink">Account</span>
      </nav>

      <header className="mt-6 flex flex-wrap items-end justify-between gap-5 border-b border-line pb-8">
        <div>
          <p className="eyebrow text-clay">Meridian Circle</p>
          <h1 className="mt-2 font-display text-[clamp(2.1rem,4.4vw,3.2rem)] leading-none">
            Welcome back, {firstName}.
          </h1>
          <p className="mt-3 text-sm text-muted">
            Member since {formatDate(user.createdAt)} · {user.email}
          </p>
        </div>

        <div className="flex gap-8 border border-line bg-paper px-6 py-4">
          <div>
            <p className="font-display text-2xl">{orders.length}</p>
            <p className="mt-0.5 text-[10px] uppercase tracking-[0.14em] text-muted">
              Orders
            </p>
          </div>
          <div className="border-l border-line pl-8">
            <p className="font-display text-2xl">{formatPrice(totalSpent)}</p>
            <p className="mt-0.5 text-[10px] uppercase tracking-[0.14em] text-muted">
              Lifetime
            </p>
          </div>
        </div>
      </header>

      <div className="mt-10 grid gap-10 lg:grid-cols-[1.7fr_1fr] lg:gap-14">
        <section>
          <div className="flex items-center justify-between">
            <h2 className="font-display text-2xl">Order history</h2>
            <Link
              href="/products"
              className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.14em] text-ink-soft transition hover:text-clay"
            >
              Continue shopping
              <ArrowRightIcon className="size-4" />
            </Link>
          </div>

          {orders.length === 0 ? (
            <div className="mt-5 border border-dashed border-line bg-paper px-6 py-14 text-center">
              <p className="font-display text-2xl">No orders yet</p>
              <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-muted">
                When you place an order it will appear here, with tracking and a
                one-click way to re-order.
              </p>
              <Link
                href="/products"
                className="mt-5 inline-flex items-center gap-2 bg-ink px-6 py-3.5 text-[11px] uppercase tracking-[0.18em] text-bone transition hover:bg-clay-deep"
              >
                Find your first object
                <ArrowRightIcon className="size-4" />
              </Link>
            </div>
          ) : (
            <div className="mt-5 space-y-4">
              {orders.map((order) => (
                <article key={order.id} className="border border-line bg-paper">
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-4">
                    <div>
                      <p className="text-[10px] uppercase tracking-[0.14em] text-muted">
                        Order
                      </p>
                      <p className="mt-0.5 text-sm font-medium">{order.orderNumber}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-[10px] uppercase tracking-[0.14em] text-muted">
                        Placed
                      </p>
                      <p className="mt-0.5 text-sm">{formatDate(order.createdAt)}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-[10px] uppercase tracking-[0.14em] text-muted">
                        Total
                      </p>
                      <p className="mt-0.5 text-sm">{formatPrice(order.totalCents)}</p>
                    </div>
                    <span className="flex items-center gap-1.5 border border-moss/30 bg-moss/10 px-2.5 py-1 text-[10px] uppercase tracking-[0.12em] text-moss">
                      <span className="size-1.5 rounded-full bg-moss" />
                      {order.status}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-4 px-5 py-4">
                    <div className="flex flex-wrap items-center gap-3">
                      {order.items.map((item) => (
                        <div key={item.id} className="flex items-center gap-2.5">
                          <div className="relative size-12 overflow-hidden bg-sand">
                            <Image
                              src={item.imageUrl}
                              alt={item.name}
                              fill
                              sizes="48px"
                              className="object-cover"
                            />
                          </div>
                          <div>
                            <p className="text-xs">{item.name}</p>
                            <p className="text-[11px] text-muted">Qty {item.quantity}</p>
                          </div>
                        </div>
                      ))}
                    </div>

                    <Link
                      href={`/order/${order.orderNumber}`}
                      className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.14em] text-clay transition hover:text-clay-deep"
                    >
                      View order
                      <ArrowUpRightIcon className="size-3.5" />
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        <aside className="h-fit space-y-4">
          <div className="border border-line bg-paper p-6">
            <div className="flex items-center gap-3">
              <span className="grid size-11 place-items-center rounded-full bg-sand text-sm font-medium">
                {initials || <UserIcon className="size-5" />}
              </span>
              <div>
                <p className="text-sm font-medium">{user.name}</p>
                <p className="text-xs text-muted">{user.email}</p>
              </div>
            </div>

            <dl className="mt-5 space-y-2.5 border-t border-line pt-4 text-xs">
              <div className="flex justify-between">
                <dt className="text-muted">Shipping details</dt>
                <dd>Saved at checkout</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-muted">Currency</dt>
                <dd>USD ($)</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-muted">Returns</dt>
                <dd>30 days</dd>
              </div>
            </dl>

            <div className="mt-5">
              <SignOutButton />
            </div>
          </div>

          <div className="border border-line bg-sand/60 p-6">
            <p className="eyebrow text-clay">Need a hand?</p>
            <p className="mt-2 text-sm leading-relaxed text-ink-soft">
              Write to our studio and a person — not a bot — will reply within a
              business day.
            </p>
            <a
              href="mailto:studio@meridian.store"
              className="mt-3 inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.14em] text-ink underline underline-offset-4"
            >
              studio@meridian.store
              <ArrowUpRightIcon className="size-3.5" />
            </a>
          </div>
        </aside>
      </div>
    </div>
  );
}
