export function DonationBanner() {
  return (
    <section className="text-center py-4 space-y-3">
      <p className="text-sm text-muted-foreground">Reklamsız hizmetimize destek olun</p>
      <div className="flex justify-center">
        <a
          href="https://www.buymeacoffee.com/umutkaplan"
          target="_blank"
          rel="noopener noreferrer"
        >
          <img
            src="https://img.buymeacoffee.com/button-api/?text=Bir%20Kahve%20ile%20Destek&emoji=&slug=umutkaplan&button_colour=fa8638&font_colour=000000&font_family=Cookie&outline_colour=000000&coffee_colour=FFDD00"
            alt="Buy me a coffee"
            className="h-10"
          />
        </a>
      </div>
    </section>
  );
}
