package com.scentstories.api.config;

import java.math.BigDecimal;
import java.util.List;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import com.scentstories.api.model.Customer;
import com.scentstories.api.model.Fragrance;
import com.scentstories.api.model.Role;
import com.scentstories.api.model.ScentFamily;
import com.scentstories.api.repository.CustomerRepository;
import com.scentstories.api.repository.FragranceRepository;
import com.scentstories.api.repository.ScentFamilyRepository;

/**
 * Runs once when the app starts. If the database is empty it adds the starting
 * catalog and the admin account, so the shop has something to show on first run.
 */
@Component
@ConditionalOnProperty(name = "app.seed.enabled", havingValue = "true")
public class DataSeeder implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(DataSeeder.class);

    private final ScentFamilyRepository familyRepo;
    private final FragranceRepository fragranceRepo;
    private final CustomerRepository customerRepo;
    private final PasswordEncoder passwordEncoder;

    public DataSeeder(ScentFamilyRepository familyRepo, FragranceRepository fragranceRepo,
                      CustomerRepository customerRepo, PasswordEncoder passwordEncoder) {
        this.familyRepo = familyRepo;
        this.fragranceRepo = fragranceRepo;
        this.customerRepo = customerRepo;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    @Transactional
    public void run(String... args) {
        if (!customerRepo.existsByRole(Role.ADMIN)) {
            customerRepo.save(new Customer("Scent", "Admin", "admin@scentstories.com",
                    passwordEncoder.encode("admin123"), Role.ADMIN));
            log.info("Created admin account admin@scentstories.com / admin123");
        }

        if (familyRepo.count() > 0) return;

        ScentFamily warm = familyRepo.save(new ScentFamily("Warm", "Amber, soft florals and sun-warmed musk."));
        ScentFamily fresh = familyRepo.save(new ScentFamily("Fresh", "Green leaves, citrus and open air."));
        ScentFamily soft = familyRepo.save(new ScentFamily("Soft", "Velvet woods, gentle spice and skin-close musk."));

        String photo1 = "https://images.unsplash.com/photo-1541643600914-78b084683601?auto=format&fit=crop&w=900&q=85";
        String photo2 = "https://images.unsplash.com/photo-1594035910387-fea47794261f?auto=format&fit=crop&w=900&q=85";
        String photo3 = "https://images.unsplash.com/photo-1592945403244-b3fbafd7f539?auto=format&fit=crop&w=900&q=85";
        String photo4 = "https://images.unsplash.com/photo-1615634260167-c8cdede054de?auto=format&fit=crop&w=900&q=85";

        fragranceRepo.saveAll(List.of(
                fragrance("Golden Hour", "Soft amber, wild rose, and the last light of day.",
                        "Soft amber, wild rose, and the last light of day.", "46.00", "Warm · Floral · Sunlit",
                        "amber", photo1, "Golden perfume bottle in warm evening light", true, 24,
                        List.of("Soft amber", "Wild rose", "Sun-warmed musk"), warm),
                fragrance("Green Reverie", "Crushed leaves, bergamot, and open air.",
                        "Crushed leaves, bergamot, and a breath of open air.", "38.00", "Fresh · Green · Quiet",
                        "green", photo2, "Green-toned perfume bottle in soft daylight", true, 30,
                        List.of("Crushed leaves", "Bergamot", "Green tea"), fresh),
                fragrance("Afterglow", "Velvet woods, pink pepper, and lingering warmth.",
                        "Velvet woods, pink pepper, and the warmth that lingers after a good night.", "44.00",
                        "Soft · Spiced · Intimate", "rose", photo3, "Rose-tinted perfume bottle on a soft background",
                        true, 18, List.of("Velvet woods", "Pink pepper", "Warm musk"), soft),
                fragrance("Morning Pages", "Neroli, white tea, and a clean page.",
                        "Neroli, white tea, and the calm of a clean first page.", "36.00", "Fresh · Citrus · Calm",
                        "green", photo4, "Perfume bottle resting in soft morning light", false, 15,
                        List.of("Neroli", "White tea", "Lemon peel"), fresh),
                fragrance("Velvet Letter", "Iris, cashmere woods, and a handwritten note.",
                        "Powdery iris and cashmere woods, like a letter kept in a drawer.", "52.00",
                        "Soft · Powdery · Tender", "rose", photo2, "Glass fragrance bottle in a warm, sunlit room",
                        false, 9, List.of("Iris", "Cashmere woods", "Vanilla"), soft),
                fragrance("Saffron Dusk", "Saffron, honeyed amber, and evening heat.",
                        "Saffron and honeyed amber for long, slow evenings.", "58.00", "Warm · Spiced · Rich",
                        "amber", photo1, "Amber perfume bottle catching the evening sun", false, 12,
                        List.of("Saffron", "Honeyed amber", "Sandalwood"), warm)
        ));
        log.info("Added 3 scent families and 6 fragrances");
    }

    private Fragrance fragrance(String name, String tagline, String description, String price, String mood,
                                String colorway, String image, String imageAlt, boolean featured, int stock,
                                List<String> notes, ScentFamily family) {
        Fragrance f = new Fragrance();
        f.setName(name);
        f.setTagline(tagline);
        f.setDescription(description);
        f.setPrice(new BigDecimal(price));
        f.setSize("50 ml");
        f.setMood(mood);
        f.setColorway(colorway);
        f.setImage(image);
        f.setImageAlt(imageAlt);
        f.setFeatured(featured);
        f.setStock(stock);
        f.setNotes(new java.util.ArrayList<>(notes));
        f.setFamily(family);
        return f;
    }
}
