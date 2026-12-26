package com.tuan.graduation_invitation;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.context.WebApplicationContext;
import org.springframework.security.test.web.servlet.setup.SecurityMockMvcConfigurers;

@SpringBootTest
class InvitationFlowTests {
    @Autowired WebApplicationContext ctx;

    MockMvc mvc() {
        return MockMvcBuilders.webAppContextSetup(ctx).apply(SecurityMockMvcConfigurers.springSecurity()).build();
    }

    @Test
    void adminRequiresKey() throws Exception {
        mvc().perform(get("/api/v1/admin/dashboard")).andExpect(status().isUnauthorized());
    }

    @Test
    void fullFlow() throws Exception {
        MockMvc mvc = mvc();
        String body = mvc.perform(post("/api/v1/admin/invitations").header("X-Admin-Key", "test-key")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"guestName\":\"Khoa Đặng\",\"salutation\":\"anh\",\"guestGroup\":\"FRIENDS\"}"))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.slug").value(org.hamcrest.Matchers.matchesPattern("anh-khoa-dang-[a-z0-9]{4}")))
                .andReturn().getResponse().getContentAsString();
        String slug = body.replaceAll(".*\"slug\":\"([^\"]+)\".*", "$1");

        mvc.perform(get("/api/v1/invitations/" + slug)).andExpect(status().isOk())
                .andExpect(jsonPath("$.guestName").value("Khoa Đặng")).andExpect(jsonPath("$.rsvp").isEmpty());
        mvc.perform(post("/api/v1/invitations/" + slug + "/open")).andExpect(status().isNoContent());
        mvc.perform(put("/api/v1/invitations/" + slug + "/rsvp").contentType(MediaType.APPLICATION_JSON)
                .content("{\"attendance\":\"ATTENDING\",\"guestCount\":2}")).andExpect(status().isOk());
        mvc.perform(put("/api/v1/invitations/" + slug + "/rsvp").contentType(MediaType.APPLICATION_JSON)
                .content("{\"attendance\":\"ATTENDING\",\"guestCount\":9}")).andExpect(status().isBadRequest());
        mvc.perform(get("/api/v1/invitations/nope")).andExpect(status().isNotFound());

        mvc.perform(post("/api/v1/wishes").contentType(MediaType.APPLICATION_JSON)
                .content("{\"authorName\":\"Khoa\",\"message\":\"Chúc mừng!\",\"invitationSlug\":\"" + slug + "\"}"))
                .andExpect(status().isAccepted());
        mvc.perform(get("/api/v1/wishes")).andExpect(jsonPath("$.content.length()").value(0));

        String pending = mvc.perform(get("/api/v1/admin/wishes").header("X-Admin-Key", "test-key"))
                .andExpect(jsonPath("$.content.length()").value(1)).andReturn().getResponse().getContentAsString();
        String id = pending.replaceAll(".*\"id\":(\\d+).*", "$1");
        mvc.perform(patch("/api/v1/admin/wishes/" + id).header("X-Admin-Key", "test-key")
                .contentType(MediaType.APPLICATION_JSON).content("{\"status\":\"APPROVED\",\"pinned\":true}"))
                .andExpect(status().isOk());
        mvc.perform(get("/api/v1/wishes")).andExpect(jsonPath("$.content.length()").value(1))
                .andExpect(jsonPath("$.content[0].pinned").value(true));
        mvc.perform(get("/api/v1/admin/dashboard").header("X-Admin-Key", "test-key"))
                .andExpect(jsonPath("$.attendingHeadcount").value(2)).andExpect(jsonPath("$.wishesApproved").value(1));
    }
}
